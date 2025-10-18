from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from ..core.db import get_db
from ..models import Ad
from ..schemas import ActiveAdResponse, ImpressionCreate, ImpressionOut, AdOut
from ..models import AdImpression

router = APIRouter()

@router.get("/active", response_model=ActiveAdResponse)
def get_active_ad(db: Session = Depends(get_db)):
    now = datetime.utcnow()
    ad = (
        db.query(Ad)
        .filter(Ad.is_active == True)
        .filter((Ad.start_at == None) | (Ad.start_at <= now))
        .filter((Ad.end_at == None) | (Ad.end_at >= now))
        .order_by(Ad.updated_at.desc())
        .first()
    )
    return {"ad": ad}

@router.post("/impressions", response_model=ImpressionOut)
def create_impression(payload: ImpressionCreate, db: Session = Depends(get_db)):
    ad = db.query(Ad).filter(Ad.id == payload.ad_id).first()
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    impression = AdImpression(ad_id=payload.ad_id, device_id=payload.device_id, completed=payload.completed)
    db.add(impression)
    db.commit()
    db.refresh(impression)
    return impression
