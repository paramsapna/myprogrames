from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import ads, admin
from .core.config import settings

app = FastAPI(title="Ad Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ads.router, prefix="/api/ads", tags=["ads"]) 
app.include_router(admin.router, prefix="/api/admin", tags=["admin"]) 

@app.get("/health")
def health():
    return {"status": "ok"}
