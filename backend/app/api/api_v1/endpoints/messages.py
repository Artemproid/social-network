from typing import Any, List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import deps
from app.services.message_factory import message_factory

router = APIRouter()


@router.get("/", response_model=List[schemas.Message])
def read_messages(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Retrieve public chat messages (backward compatibility).
    """
    crud.crud_chat.add_user_to_public_chat(db, current_user.id)
    messages = crud.crud_message.get_messages(db, skip=skip, limit=limit)
    return messages


@router.get("/chat/{chat_id}/", response_model=List[schemas.Message])
def get_chat_messages(
    chat_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    if not crud.crud_chat.is_user_in_chat(db, current_user.id, chat_id):
        raise HTTPException(status_code=403, detail="You are not a participant of this chat")
    messages = crud.crud_message.get_chat_messages(db, chat_id=chat_id, skip=skip, limit=limit)
    return messages


@router.get("/private/{user_id}/", response_model=List[schemas.Message])
def get_private_messages(
    user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    chat = crud.crud_chat.get_or_create_private_chat(db, current_user.id, user_id)
    messages = crud.crud_message.get_chat_messages(db, chat_id=chat.id, skip=skip, limit=limit)
    return messages


@router.post("/", response_model=schemas.Message)
async def create_message(
    *,
    message_in: schemas.MessageCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    if not crud.crud_chat.is_user_in_chat(db, current_user.id, message_in.chat_id):
        raise HTTPException(status_code=403, detail="You are not a participant of this chat")
    newline_char = '\n'
    processed_data = message_factory.create_message_data(
        content=message_in.content,
        message_type=message_in.message_type,
        auto_detect=True,
        current_user=current_user,
    )
    message_in.content = processed_data["content"]
    message_in.message_type = processed_data["message_type"]
    message = crud.crud_message.create_message(
        db=db, message_in=message_in, user_id=current_user.id
    )
    from app.core.websocket import manager
    message_dict = {
        "id": message.id,
        "content": message.content,
        "message_type": message.message_type.value,
        "created_at": message.created_at.isoformat(),
        "user_id": message.user_id,
        "chat_id": message.chat_id,
        "delivered_at": message.delivered_at.isoformat() if message.delivered_at else None,
        "read_at": message.read_at.isoformat() if message.read_at else None,
        "user": {
            "id": message.user.id,
            "username": message.user.username,
            "email": message.user.email
        }
    }
    await manager.broadcast_new_message(message_in.chat_id, message_dict)
    return message


@router.patch("/{message_id}", response_model=schemas.Message)
async def edit_message(
    message_id: int,
    message_update: schemas.MessageCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
):
    msg = crud.crud_message.get_message(db, message_id)
    if not msg or msg.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")
    msg.content = message_update.content
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


@router.delete("/{message_id}")
async def delete_message(
    message_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
):
    msg = crud.crud_message.get_message(db, message_id)
    if not msg or msg.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")
    db.delete(msg)
    db.commit()
    return {"status": "ok"}


@router.post("/{message_id}/delivered")
async def mark_delivered(
    message_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
):
    msg = crud.crud_message.get_message(db, message_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    from datetime import datetime
    msg.delivered_at = datetime.utcnow()
    db.add(msg)
    db.commit()
    return {"status": "ok"}


@router.post("/{message_id}/read")
async def mark_read(
    message_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
):
    msg = crud.crud_message.get_message(db, message_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    from datetime import datetime
    msg.read_at = datetime.utcnow()
    db.add(msg)
    db.commit()
    return {"status": "ok"} 