from fastapi import APIRouter
from fastapi.staticfiles import StaticFiles
from .core.config import settings
import os

router = APIRouter()

# Ensure directory exists
os.makedirs(settings.media_dir, exist_ok=True)

static_files = StaticFiles(directory=settings.media_dir)
