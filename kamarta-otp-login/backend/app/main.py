from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import Column, Integer, String, DateTime, func
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy import create_engine, select
from typing import Optional
import os
import jwt
from datetime import datetime, timedelta

DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:password@127.0.0.1:3306/kamarta")
JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret")
JWT_EXPIRES_IN_SECONDS = int(os.getenv("JWT_EXPIRES_IN_SECONDS", "86400"))
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*")

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    phone_number = Column(String(32), unique=True, index=True, nullable=False)
    name = Column(String(128), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

class CheckUserRequest(BaseModel):
    phoneNumber: str

class UserModel(BaseModel):
    id: int
    phoneNumber: str
    name: Optional[str] = None


class CheckUserResponse(BaseModel):
    user: UserModel
    token: str

class UserResponse(BaseModel):
    id: int
    phoneNumber: str
    name: Optional[str] = None

app = FastAPI(title="Kamarta OTP Login System API")

# CORS
origins = [o.strip() for o in ALLOWED_ORIGINS.split(',')] if ALLOWED_ORIGINS != "*" else ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables if not exist
Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_jwt(user_id: int) -> str:
    payload = {
        "sub": str(user_id),
        "exp": datetime.utcnow() + timedelta(seconds=JWT_EXPIRES_IN_SECONDS),
        "iat": datetime.utcnow(),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def parse_bearer_token(authorization: Optional[str] = Header(default=None)) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.split()
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1]
    return None


@app.post("/api/checkUser", response_model=CheckUserResponse)
def check_user(payload: CheckUserRequest, db=Depends(get_db), token: Optional[str] = Depends(parse_bearer_token)):
    # NOTE: In production, verify Firebase ID token here using Google certs.
    # We trust that frontend already verified OTP with Firebase; we accept phone number.
    phone = payload.phoneNumber.strip()
    if not phone:
        raise HTTPException(status_code=400, detail="phoneNumber required")

    user = db.execute(select(User).where(User.phone_number == phone)).scalar_one_or_none()
    if user is None:
        user = User(phone_number=phone)
        db.add(user)
        db.commit()
        db.refresh(user)

    # Create server-side JWT (optional for subsequent API calls)
    server_token = create_jwt(user.id)

    # Return user info and token
    return CheckUserResponse(
        user=UserModel(id=user.id, phoneNumber=user.phone_number, name=user.name),
        token=server_token,
    )


@app.get("/api/user/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db=Depends(get_db)):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(id=user.id, phoneNumber=user.phone_number, name=user.name)


class LogoutResponse(BaseModel):
    success: bool

@app.post("/api/logout", response_model=LogoutResponse)
def logout():
    # Stateless JWT — client can discard token. For Firebase, signOut on client.
    return LogoutResponse(success=True)


@app.get("/")
async def root():
    return {"status": "ok"}
