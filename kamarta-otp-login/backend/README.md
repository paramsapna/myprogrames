Kamarta OTP Login System - Backend

Run locally:

```bash
python -m venv .venv && source .venv/bin/activate
pip install -e .
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Environment vars: see `.env.example` and set `DATABASE_URL` to a MySQL instance.

Database schema is auto-created (table `users`).
