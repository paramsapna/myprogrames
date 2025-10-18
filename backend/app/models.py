from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum
from sqlalchemy.sql import func
from .core.db import Base
import enum

class AdType(str, enum.Enum):
    image = "image"
    video = "video"

class Ad(Base):
    __tablename__ = "ads"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(String(1024), nullable=True)
    media_url = Column(String(1024), nullable=False)
    media_type = Column(Enum(AdType), nullable=False)
    duration_seconds = Column(Integer, nullable=False, default=5)  # 5 or 10
    is_active = Column(Boolean, nullable=False, default=True)
    allow_skip = Column(Boolean, nullable=False, default=True)
    start_at = Column(DateTime, nullable=True)
    end_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())

class AdImpression(Base):
    __tablename__ = "ad_impressions"

    id = Column(Integer, primary_key=True, index=True)
    ad_id = Column(Integer, nullable=False)
    device_id = Column(String(255), nullable=True)
    completed = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
