import os
from fastapi import UploadFile
from .core.config import settings
from datetime import datetime

os.makedirs(settings.media_dir, exist_ok=True)

def build_media_url(filename: str) -> str:
    return f"/media/{filename}"

async def save_upload(file: UploadFile) -> str:
    # Save with timestamp prefix to avoid collisions
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S%f")
    safe_name = file.filename.replace("/", "_").replace("\\", "_")
    target_name = f"{timestamp}_{safe_name}"
    target_path = os.path.join(settings.media_dir, target_name)

    contents = await file.read()
    with open(target_path, "wb") as f:
        f.write(contents)

    return build_media_url(target_name)
