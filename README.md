# Toduks

**English** | [Português](README.pt-BR.md)

A gamified to-do app: finishing tasks earns duks, which you spend on rewards (R$ 1.00 = 1,000 duks).

## Features
- Tasks with categories, recurrence and a daily streak
- Reward store
- Due dates, priorities and subtasks
- Custom categories
- Duks history and a +10% bonus after a 7-day streak
- Installable PWA that opens offline
- JSON export and import
- Login and password recovery with Supabase
- Cloud sync, with a local copy in the browser
- E-mail reminders with FastAPI
- Light and dark themes, sounds and animations

## Setup (Supabase)
1. Copy `.env.example` to `.env.local` and fill in the URL and publishable key (the project's Connect button).
2. Copy `server/.env.example` to `server/.env` and fill in the SMTP and Supabase values.
3. In the SQL Editor, run `supabase.sql` once.
4. In Authentication > URL Configuration, set `http://localhost:5173` as the Site URL.

## Run with Docker
    docker compose --env-file .env.local up --build -d

Open http://localhost:5173. Stop with `docker compose --env-file .env.local down`.

The default time zone is `America/Sao_Paulo`. To change it, add `TZ=Your/Zone` to `.env.local`.

## Run without Docker
Requires Node 20+, Python 3.11+ and [uv](https://docs.astral.sh/uv/).

    npm install
    npm run dev

In another terminal:

    cd server
    uv run --env-file .env uvicorn main:app

## E-mail reminders
Reminders are sent to the logged-in account's e-mail. `SMTP_USER` is only the sender. E-mails go out only while the server is running.

## Where to edit
In `src/App.jsx`:
- `fetchPrice`: placeholder for a future price API

Default categories are in `DEFAULT_CATS` (`src/data.js`).
