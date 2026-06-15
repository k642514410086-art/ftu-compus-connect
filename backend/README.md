# FTU Campus Connect - Minimal Backend

This is a minimal Express + MongoDB backend to serve `events` to the frontend `index.html`.

Prerequisites
- Node.js 18+ (or compatible)
- MongoDB Atlas cluster and a database user (e.g. `adminftu`)

Setup
1. Copy `.env.example` to `.env` and fill `MONGODB_URI` (replace password)

```bash
cd backend
npm install
cp .env.example .env
# edit .env and set MONGODB_URI with your password
npm start
```

API
- `GET /api/events` — list events
- `POST /api/events` — create event (JSON body: `title`, `event_date`, `criterion_id`, ...)
- `PUT /api/events/:id` — update event
- `DELETE /api/events/:id` — delete event

Frontend
- Update `index.html` to call `http://localhost:3000/api/events` via `fetch` instead of writing to `localStorage`.

Security note
- NEVER commit `.env` with credentials. Keep Atlas password secret.
