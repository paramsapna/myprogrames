from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    database_url: str = "sqlite+sqlite:///./adservice.db"  # intentionally invalid to enforce override
    # For SQLAlchemy, prefer sqlite+aiosqlite (async) or sqlite (sync). We'll use sync engine for simplicity.
    # Using path in project root under backend/var
    db_path: str = os.getenv("AD_DB_PATH", "./backend/var/adservice.db")
    media_dir: str = os.getenv("AD_MEDIA_DIR", "./backend/var/media")
    cors_allow_origins: List[str] = ["*"]
    admin_token: str = os.getenv("AD_ADMIN_TOKEN", "changeme-admin-token")

    class Config:
        env_prefix = "AD_"
        env_file = ".env"

settings = Settings()
