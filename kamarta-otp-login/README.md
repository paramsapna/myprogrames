Kamarta OTP Login System

Monorepo structure:

- frontend/ — React + Vite + Tailwind + Firebase Phone Auth + Capacitor
- backend/ — FastAPI + SQLAlchemy (MySQL)

Getting started

Backend:
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Frontend (web):
```bash
cd frontend
cp .env.example .env # fill Firebase + API base URL
npm install
npm run dev
```

Mobile (Capacitor):
```bash
cd frontend
npm run build
npx cap sync
npx cap add android # first time
npx cap open android
# iOS on macOS:
# npx cap add ios && npx cap open ios
```

Notes
- Configure Firebase Phone Authentication and add web app credentials in `.env`.
- For production, verify Firebase ID tokens on backend (Google certs) before trusting phone numbers.
- The backend issues a JWT on `/api/checkUser`; frontend stores it in an Axios default header for future calls.
