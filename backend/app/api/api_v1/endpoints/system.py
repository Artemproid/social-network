from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import os

from app import models
from app.api import deps
from app.core.redis_client import redis_client, get_online_users_data

router = APIRouter()


@router.get("/health")
async def health(db: Session = Depends(deps.get_db), current_user: models.User = Depends(deps.get_current_active_user)):
    return {
        "status": "ok",
        "user_id": current_user.id,
        "is_premium": current_user.is_premium,
        "stripe_customer_id": getattr(current_user, "stripe_customer_id", None),
        "env": {
            "hf_enabled": bool(os.getenv("HF_API_TOKEN")),
        }
    }


@router.get("/metrics")
def get_metrics(
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Dict[str, Any]:
    """
    Получить метрики системы (только для аутентифицированных пользователей).
    """
    online_users = get_online_users_data()
    
    return {
        "online_users_count": len(online_users),
        "online_users": online_users,
        "redis_connected": redis_client.is_connected(),
        "system_status": "operational"
    }


@router.get("/redis/info")
def get_redis_info(
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Dict[str, Any]:
    """
    Получить информацию о Redis (только для админов/разработки).
    """
    if not redis_client.is_connected():
        raise HTTPException(status_code=503, detail="Redis not connected")
    
    try:
        # Получаем базовую информацию о Redis
        info = redis_client.redis_client.info()
        
        return {
            "connected": True,
            "version": info.get("redis_version"),
            "used_memory": info.get("used_memory_human"),
            "connected_clients": info.get("connected_clients"),
            "total_commands_processed": info.get("total_commands_processed"),
            "uptime_in_seconds": info.get("uptime_in_seconds")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Redis error: {str(e)}")


@router.post("/redis/clear-cache")
def clear_redis_cache(
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Dict[str, str]:
    """
    Очистить кэш Redis (осторожно!).
    """
    if not redis_client.is_connected():
        raise HTTPException(status_code=503, detail="Redis not connected")
    
    try:
        # Очищаем только кэшированные данные, не статусы пользователей
        pattern = "cache:*"
        keys = redis_client.redis_client.keys(pattern)
        if keys:
            redis_client.redis_client.delete(*keys)
        
        return {"message": f"Cleared {len(keys)} cache entries"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Redis error: {str(e)}")


ALLOWED_MEDIA_TYPES = {"image", "video", "voice"}

@router.post("/upload/{media_type}")
async def upload_media(
    media_type: str,
    file: UploadFile = File(...),
    current_user: models.User = Depends(deps.get_current_active_user)
):
    if media_type not in ALLOWED_MEDIA_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported media type")
    media_root = os.path.join(os.getcwd(), "media", media_type)
    os.makedirs(media_root, exist_ok=True)
    filename = file.filename or "file"
    safe_name = "_".join(filename.split())
    save_path = os.path.join(media_root, safe_name)
    with open(save_path, "wb") as out:
        content = await file.read()
        out.write(content)
    url = f"/media/{media_type}/{safe_name}"
    return {"url": url}
