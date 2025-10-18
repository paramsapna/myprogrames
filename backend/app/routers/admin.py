from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, Header
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
import os

from ..core.db import get_db
from ..core.config import settings
from ..models import Ad, AdType
from ..schemas import AdCreate, AdUpdate, AdOut
from ..utils import save_upload

router = APIRouter()

def require_admin(authorization: str | None = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing Authorization header")
    # Expect format: Bearer <token> or raw token
    token = authorization.replace("Bearer ", "").strip()
    if token != settings.admin_token:
        raise HTTPException(status_code=403, detail="Invalid admin token")
    return True

@router.get("/ads", response_model=list[AdOut])
def list_ads(db: Session = Depends(get_db), _: bool = Depends(require_admin)):
    return db.query(Ad).order_by(Ad.created_at.desc()).all()

@router.post("/ads", response_model=AdOut)
async def create_ad(
    title: str = Form(...),
    description: Optional[str] = Form(None),
    duration_seconds: int = Form(...),
    is_active: bool = Form(True),
    allow_skip: bool = Form(True),
    start_at: Optional[str] = Form(None),
    end_at: Optional[str] = Form(None),
    media_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: bool = Depends(require_admin),
):
    if duration_seconds not in (5, 10):
        raise HTTPException(status_code=422, detail="duration_seconds must be 5 or 10")

    if media_type not in (AdType.image.value, AdType.video.value):
        raise HTTPException(status_code=422, detail="media_type must be image or video")

    media_url = await save_upload(file)

    def parse_dt(s: Optional[str]) -> Optional[datetime]:
        if not s:
            return None
        try:
            # accept ISO8601
            return datetime.fromisoformat(s)
        except Exception:
            raise HTTPException(status_code=422, detail="Invalid datetime format")

    ad = Ad(
        title=title,
        description=description,
        duration_seconds=duration_seconds,
        is_active=is_active,
        allow_skip=allow_skip,
        start_at=parse_dt(start_at),
        end_at=parse_dt(end_at),
        media_type=AdType(media_type),
        media_url=media_url,
    )
    db.add(ad)
    db.commit()
    db.refresh(ad)
    return ad

@router.get("/ads/{ad_id}", response_model=AdOut)
def get_ad(ad_id: int, db: Session = Depends(get_db), _: bool = Depends(require_admin)):
    ad = db.query(Ad).filter(Ad.id == ad_id).first()
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    return ad

@router.patch("/ads/{ad_id}", response_model=AdOut)
def update_ad(ad_id: int,
              title: Optional[str] = Form(None),
              description: Optional[str] = Form(None),
              duration_seconds: Optional[int] = Form(None),
              is_active: Optional[bool] = Form(None),
              allow_skip: Optional[bool] = Form(None),
              start_at: Optional[str] = Form(None),
              end_at: Optional[str] = Form(None),
              db: Session = Depends(get_db),
              _: bool = Depends(require_admin)):
    ad = db.query(Ad).filter(Ad.id == ad_id).first()
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")

    if duration_seconds is not None and duration_seconds not in (5, 10):
        raise HTTPException(status_code=422, detail="duration_seconds must be 5 or 10")

    def parse_dt(s: Optional[str]) -> Optional[datetime]:
        if s is None:
            return None
        if s == "":
            return None
        try:
            return datetime.fromisoformat(s)
        except Exception:
            raise HTTPException(status_code=422, detail="Invalid datetime format")

    if title is not None:
        ad.title = title
    if description is not None:
        ad.description = description
    if duration_seconds is not None:
        ad.duration_seconds = duration_seconds
    if is_active is not None:
        ad.is_active = is_active
    if allow_skip is not None:
        ad.allow_skip = allow_skip
    if start_at is not None:
        ad.start_at = parse_dt(start_at)
    if end_at is not None:
        ad.end_at = parse_dt(end_at)

    db.commit()
    db.refresh(ad)
    return ad

@router.delete("/ads/{ad_id}")
def delete_ad(ad_id: int, db: Session = Depends(get_db), _: bool = Depends(require_admin)):
    ad = db.query(Ad).filter(Ad.id == ad_id).first()
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    db.delete(ad)
    db.commit()
    return {"ok": True}
