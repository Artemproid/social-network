from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import asyncio
import os
from fastapi.staticfiles import StaticFiles

from app.api.api_v1.api import api_router
from app.db.session import SessionLocal, engine
from app.db.base import Base


# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Social Network API",
    description="Simple social network API with chat functionality",
    version="0.1.0",
)

# Serve media files
MEDIA_ROOT = os.path.join(os.getcwd(), "media")
os.makedirs(os.path.join(MEDIA_ROOT, "image"), exist_ok=True)
os.makedirs(os.path.join(MEDIA_ROOT, "video"), exist_ok=True)
os.makedirs(os.path.join(MEDIA_ROOT, "voice"), exist_ok=True)
app.mount("/media", StaticFiles(directory=MEDIA_ROOT), name="media")

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with actual domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")


@app.on_event("startup")
async def startup_event():
    # Application startup
    pass


@app.get("/")
def root():
    return {"message": "Welcome to the Social Network API"} 