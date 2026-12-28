# Toduks

**English** | [Português](README.pt-BR.md)

**Links:** [Landing page](https://toduks.vercel.app/) · [Web app](https://toduks-app.vercel.app/)

A gamified to-do app: finishing tasks earns duks, which you spend on rewards you choose (R$ 1.00 = 1,000 duks). The app's interface is in Portuguese.

## Features

**Tasks**
- Due dates with optional hour and minute, priorities, descriptions and subtasks
- Recurrence by weekday and e-mail reminders with optional hour/minute
- Automatic task ordering by date and time, or manual drag-and-drop (hold for 600 ms on touch screens)
- Full task descriptions directly on task cards
- Task window with read and edit modes
- Automatic category detection from keywords, plus custom categories

**Gamification**
- Priority reward modifiers: low −10%, medium unchanged, high +20%; streak bonus is applied on top.
- Reward store and duks history
- Streak map and a +10% bonus from the 7th consecutive day

**Account and settings**
- Sign up, login and password recovery
- Display name, e-mail and password change, sign out of other devices and account deletion
- Light, dark or system theme, accent color, larger text, sounds and animations

**Data**
- Cloud sync with a local copy in the browser
- Installable PWA that opens offline
- JSON export and import

## Stack
React 18, Vite, Tailwind CSS, Framer Motion, Supabase (auth and database) and FastAPI (reminders).

## Setup

### 1. Supabase
Create a project at [supabase.com](https://supabase.com), then:

1. In the SQL Editor, run `supabase.sql` (data table and access policies).
2. Run `supabase-account.sql` (account deletion).
3. In Authentication > URL Configuration, set `http://localhost:5173` as the Site URL.
4. Optional: in Authentication > Sign In / Providers > Email, turn **Confirm email** off for local testing. Keep it on if you publish the app.

### 2. Environment variables

    cp .env.example .env.local
    cp server/.env.example server/.env

| File | Variable | Value |
|---|---|---|
| `.env.local` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Project's Connect button |
| `server/.env` | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Same values, without `VITE_` |
| `server/.env` | `SMTP_USER`, `SMTP_PASSWORD` | Sender address and its app password |
| `server/.env` | `SEND_HOUR` | Default hour for reminders without a specific time (default 8) |

## Run

### Without Docker
Requires Node 20+, Python 3.11+ and [uv](https://docs.astral.sh/uv/).

    npm install
    npm run dev

The app runs at http://localhost:5173. For e-mail reminders, in another terminal:

    cd server
    uv run --env-file .env uvicorn main:app

### With Docker

    docker compose --env-file .env.local up --build -d

Stop with `docker compose --env-file .env.local down`. The default time zone is `America/Sao_Paulo`; to change it, add `TZ=Your/Zone` to `.env.local`.

### Test the PWA

    npm run build
    npm run preview

Open http://localhost:4173. Installing on a phone requires the app to be published over HTTPS.

## E-mail reminders
Reminders go to the logged-in account's e-mail; `SMTP_USER` is only the sender. E-mails are sent only while the server is running, and overdue one-time reminders go out when it comes back. Timed reminders use the time zone selected automatically from the device at scheduling time; date-only reminders use SEND_HOUR. The worker checks every minute, so delivery may occur shortly after the requested minute. Update the FastAPI server as well as the web app to enable timed reminders.

## Project structure

    src/
      App.jsx        main screen, tasks and store
      Auth.jsx       login, sign up and password recovery
      Task.jsx       task card and window
      Settings.jsx   settings sections
      Profile.jsx    account management
      History.jsx    duks history
      Streak.jsx     streak map and weekday picker
      data.js        business rules and default categories
      cloud.js       sync with Supabase
      prefs.js       device preferences
      ui.jsx         shared components
    server/main.py   reminder API

## Security notes
- The publishable key is public by design; data is protected by Row Level Security. Never put a secret or `service_role` key in the front-end.
- Do not commit `.env.local` or `server/.env`.
- Balance and rewards are calculated in the browser, so a user can tamper with their own values.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Não foi possível carregar seus dados" | Run `supabase.sql` and check the URL and key |
| "Faltam no .env" | Fill in the listed variables in `server/.env` |
| Account deletion asks for configuration | Run `supabase-account.sql` |
| Changes to `.env.local` have no effect | Restart `npm run dev` |
