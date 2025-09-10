from datetime import timedelta
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app import crud
from app.api import deps
from app.core.security import create_access_token, create_refresh_token, ACCESS_TOKEN_EXPIRE_MINUTES
from app.schemas.token import Token
from app.schemas.user import User, UserCreate
from jose import jwt, JWTError
from app.core.security import SECRET_KEY, ALGORITHM

router = APIRouter()


@router.post("/register/", response_model=User)
def register_user(
    user_in: UserCreate,
    db: Session = Depends(deps.get_db),
) -> Any:
    try:
        user = crud.crud_user.get_user_by_email(db, email=user_in.email)
        if user:
            raise HTTPException(status_code=400, detail="A user with this email already exists.")
        user = crud.crud_user.get_user_by_username(db, username=user_in.username)
        if user:
            raise HTTPException(status_code=400, detail="A user with this username already exists.")
        user = crud.crud_user.create_user(db, user_in=user_in)
        return user
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/login/", response_model=Token)
def login(
    response: Response,
    db: Session = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends(),
) -> Any:
    try:
        user = crud.crud_user.authenticate_user(db, username=form_data.username, password=form_data.password)
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username or password", headers={"WWW-Authenticate": "Bearer"})
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(subject=user.id, expires_delta=access_token_expires)
        refresh_token = create_refresh_token(subject=user.id)
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=False,
            samesite="lax",
            path="/api/auth/refresh/",
            max_age=14 * 24 * 3600,
        )
        return {"access_token": access_token, "token_type": "bearer"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/refresh/", response_model=Token)
def refresh_token(request: Request, response: Response, db: Session = Depends(deps.get_db)) -> Any:
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user_id = int(payload.get("sub"))
        user = crud.crud_user.get_user(db, user_id=user_id)
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(subject=user.id, expires_delta=access_token_expires)
        return {"access_token": access_token, "token_type": "bearer"}
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token") 
    