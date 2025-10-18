import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .core.config import settings
from .routers import ads, admin
from .core.db import Base, engine
from fastapi.responses import HTMLResponse
import pathlib

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Ad Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount media
os.makedirs(settings.media_dir, exist_ok=True)
app.mount("/media", StaticFiles(directory=settings.media_dir), name="media")

app.include_router(ads.router, prefix="/api/ads", tags=["ads"]) 
app.include_router(admin.router, prefix="/api/admin", tags=["admin"]) 

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/admin", response_class=HTMLResponse)
def admin_index():
    index_path = pathlib.Path(__file__).parent / "admin_ui" / "index.html"
    if index_path.exists():
        return index_path.read_text(encoding="utf-8")
    return "<h1>Admin UI missing</h1>"
