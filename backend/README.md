# Ad Service Backend (FastAPI)

Quick start:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.app.server:app --reload --host 0.0.0.0 --port 8000
```

Media uploaded files are stored under `backend/var/media`. Configure via env vars:

- `AD_DB_PATH` (default `./backend/var/adservice.db`)
- `AD_MEDIA_DIR` (default `./backend/var/media`)

API:
- `GET /api/ads/active` → `{ ad: { id, title, media_url, media_type, duration_seconds, allow_skip, ... } }`
- `POST /api/ads/impressions` → record impression

Admin:
- `GET /api/admin/ads` list
- `POST /api/admin/ads` (multipart form: title, description, duration_seconds, is_active, allow_skip, start_at, end_at, media_type, file)
- `GET /api/admin/ads/{id}`
- `PATCH /api/admin/ads/{id}` (multipart form like create, all optional)
- `DELETE /api/admin/ads/{id}`

Serve media under `/media/...`.
