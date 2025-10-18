from pydantic import BaseModel, HttpUrl, Field
from typing import Optional, Literal
from datetime import datetime

class AdBase(BaseModel):
    title: str
    description: Optional[str] = None
    duration_seconds: Literal[5, 10] = Field(default=5)
    is_active: bool = True
    allow_skip: bool = True
    start_at: Optional[datetime] = None
    end_at: Optional[datetime] = None

class AdCreate(AdBase):
    media_type: Literal["image", "video"]
    # media file provided via upload; media_url set by server

class AdUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    duration_seconds: Optional[Literal[5, 10]] = None
    is_active: Optional[bool] = None
    allow_skip: Optional[bool] = None
    start_at: Optional[datetime] = None
    end_at: Optional[datetime] = None

class AdOut(AdBase):
    id: int
    media_url: str
    media_type: Literal["image", "video"]

    class Config:
        from_attributes = True

class ActiveAdResponse(BaseModel):
    ad: Optional[AdOut] = None

class ImpressionCreate(BaseModel):
    ad_id: int
    device_id: Optional[str] = None
    completed: bool = False

class ImpressionOut(BaseModel):
    id: int
    ad_id: int
    device_id: Optional[str]
    completed: bool
    created_at: datetime

    class Config:
        from_attributes = True
