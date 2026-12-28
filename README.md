# Toduks

<a href="https://toduks-app.vercel.app/"><img src="public/logo.svg" alt="Toduks logo" width="160"></a>

**Turn everyday tasks into progress you can reward yourself for.**

[English](README.md) · [Português (Brasil)](README.pt-BR.md)

[Open the app](https://toduks-app.vercel.app/) · [Landing page](https://toduks.vercel.app/) · [Android releases](https://github.com/carlosfdsn/toduks/releases) · [Report an issue](https://github.com/carlosfdsn/toduks/issues)

Toduks is a gamified personal task manager that combines a to-do list, customizable rewards, and a consistency tracker. It uses a virtual currency called **duks** to connect completing tasks with incentives that you choose.

## Contents

- [The problem](#the-problem)
- [The solution](#the-solution)
- [How Toduks works](#how-toduks-works)
- [Features](#features)
- [Getting started as a user](#getting-started-as-a-user)
- [Architecture and stack](#architecture-and-stack)
- [Local development](#local-development)
- [Deployment and Android](#deployment-and-android)
- [Tests](#tests)
- [Security, privacy and limitations](#security-privacy-and-limitations)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## The problem

A conventional to-do list helps you remember what needs to be done, but it does not necessarily help you stay motivated to do it.

Everyday productivity can be undermined by several recurring problems:

- **Procrastination:** tasks with long-term benefits can be difficult to start when their rewards are not immediately visible.
- **Competing priorities:** work, study, and personal tasks compete for the same limited time.
- **Inconsistent routines:** completing a task one day is easier than maintaining a habit over time.
- **Invisible progress:** ticking a box is useful, but it can be difficult to see how small achievements accumulate.
- **Fragmented organization:** tasks, reminders, goals, and rewards are often managed in separate places.

Toduks is designed to address these problems through a lightweight, personal system. It is not a claim that gamification solves procrastination for everyone; the goal is to make progress more tangible and encourage consistent behavior without making task management unnecessarily complicated.

## The solution

Toduks combines task planning and a virtual reward system in one application.

Instead of only marking a task as complete, you earn duks based on its category, priority, and consistency bonus. You can save those duks toward rewards you define yourself, such as a coffee, a book, a game, or time for a hobby.

| Problem | How Toduks addresses it |
| --- | --- |
| Difficulty starting tasks | Immediate feedback through duks and visible reward progress |
| Difficulty deciding what to do first | Priorities, deadlines, chronological sorting and manual ordering |
| Large tasks feel overwhelming | Editable subtasks and progress indicators |
| Inconsistent routines | Repeating tasks, a streak calendar and a consistency bonus |
| Forgetting important activities | Scheduled email reminders, when the reminder service is running |
| Progress feels invisible | Balance, reward goals and transaction history |
| Moving between devices | Account-based cloud sync, local cache and JSON backup |

The app does not impose a particular reward or routine. You decide what matters and what your virtual rewards represent.

## How Toduks works

1. Create a task and choose one or more categories. Toduks suggests categories using keywords in the title.
2. Set a priority and optionally a due date, time, reminder, recurrence, description and subtasks.
3. Complete the task to earn duks. The balance, history and streak are updated.
4. Create a reward in the store by naming something you want and entering its value in Brazilian reais (BRL).
5. Accumulate enough duks to redeem the reward inside the app.

### Duks economy

The conversion is **R$ 1.00 = 1,000 duks**. Duks are virtual points, not money, cryptocurrency, an investment or a payment method. Redeeming a reward records a virtual transaction; it does not buy an item or transfer real money.

Default category values:

| Category | Base reward |
| --- | ---: |
| Work | 600 duks |
| Studies | 400 duks |
| Personal | 150 duks |

Custom categories can have their own labels, keyword lists and base values. If multiple categories are selected, the highest category value is used instead of adding them together.

### Priority modifiers

| Priority | Multiplier | Work | Studies | Personal |
| --- | ---: | ---: | ---: | ---: |
| Low | 90% (−10%) | 540 | 360 | 135 |
| Medium | 100% | 600 | 400 | 150 |
| High | 120% (+20%) | 720 | 480 | 180 |

These examples exclude the streak bonus. From the seventh consecutive day with at least one completed task, a further **10% bonus** applies.

```text
Duks earned = round(highest category value × priority multiplier × streak multiplier)
Streak multiplier = 1.10 when active, otherwise 1.00
```

For example, a high-priority study task earns 480 duks, or 528 duks when the streak bonus is active. The final amount is rounded to a whole number.

Undoing a completion reverses its credited amount. Editing the priority or category of a completed task adjusts the balance by the difference. Existing credited amounts are not automatically recalculated just because the reward rules change.

Subtasks track progress but do not earn separate duks.

### Example: saving toward a reward

A reward with a value of R$ 2.00 costs 2,000 duks. Without the streak bonus:

| Completed task | Duks earned |
| --- | ---: |
| 3 high-priority work tasks (3 × 720) | 2,160 |
| Redeem reward | −2,000 |
| Remaining balance | 160 |

You still decide whether and when to obtain the real-world reward.

## Features

### Task management

- Create, read, edit, complete, reopen and delete tasks.
- Add, edit, complete, reopen and delete subtasks independently.
- View the complete description directly on the task card.
- Set low, medium or high priority, with compact colored indicators.
- Configure a deadline with optional hour and minute.
- Schedule email reminders with optional hour and minute; select weekdays for recurring tasks.
- Filter all, pending and completed tasks.
- Automatically group tasks by date and sort by date, time and then priority for ties. Tasks without a time come last on the same date.
- Reorder manually within each date group using drag-and-drop, a 600 ms long press on touch screens, or keyboard/button controls. Manual reordering does not change deadlines or priority.
- Create custom categories or use keyword-based suggestions.

### Gamification and consistency

- Live reward preview based on priority and category.
- Duks balance and a configurable reward store.
- Progress toward rewards and redemption history.
- Streak calendar showing recent activity, current streak and best streak.
- Optional completion sounds, animations and confetti.

### Accounts, preferences and data

- Sign up, sign in, recover a password and manage profile information.
- Change email or password, sign out of other devices and delete an account.
- Portuguese and English interface, light/dark/system themes and accent colors.
- Larger text, adjustable sound volume, animation controls, default priority and optional deletion confirmation.
- Cloud synchronization through Supabase with a browser-local copy.
- Installable PWA with cached offline access after the initial online setup.
- JSON export/import and a reset-progress option.

## Getting started as a user

### Web app

1. Visit [toduks-app.vercel.app](https://toduks-app.vercel.app/).
2. Create an account or sign in.
3. Add your first task and choose a category.
4. Create a reward in the store and start collecting duks.

### Install as an app

| Platform | Installation |
| --- | --- |
| Android | Open the web app in Chrome and choose Install app/Add to home screen, or download a debug APK from [GitHub Releases](https://github.com/carlosfdsn/toduks/releases). |
| iPhone/iPad | Open in Safari, select Share → Add to Home Screen. |
| Desktop | Use the installation option in a compatible browser such as Chrome or Edge. |

The web app requires HTTPS for normal PWA installation on mobile. Installing the PWA or APK does not by itself start the email reminder backend. The GitHub APK is a debug build, not a published Google Play application.

## Architecture and stack

Toduks uses a React frontend, Supabase for authenticated cloud storage and a separate Python service for scheduled email delivery.

```mermaid
flowchart LR
    U[User] --> F["React / PWA / Android"]
    F <--> L[Local storage]
    F <--> S["Supabase Auth + PostgreSQL"]
    F -->|"PUT /api/reminders"| API[FastAPI]
    API -->|Verify access token| S
    API <--> J["reminders.json"]
    API --> W["Worker: checks every minute"]
    W --> SMTP[SMTP email]
    SMTP --> U
```

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React 18, Vite | Interface, app state and task workflows |
| Styling | Tailwind CSS, Lucide, Framer Motion | Responsive UI, icons and animations |
| Business rules | JavaScript | Duks, category detection, recurrence, sorting and streak |
| Authentication | Supabase Auth | Account and session management |
| Cloud data | Supabase PostgreSQL / RLS | Per-user JSONB data and access control |
| Local data | localStorage, service worker | Cached app and local data copy |
| Reminders | Python, FastAPI, Uvicorn, SMTP | Reminder API, scheduling and email delivery |
| Mobile | Capacitor / Android | Android packaging |
| Infrastructure | Docker Compose, Nginx, GitHub Actions | Self-hosting, reverse proxy, automated APK build |

### Data and synchronization

Supabase stores one row per user in `public.toduks_data`, keyed by `user_id`, containing the JSONB application state and `updated_at`. The state includes tasks, rewards, categories, balance, streak activity, manual order and transaction history.

The frontend saves a local copy and uploads changes after a short delay. If the network fails it retains pending changes and retries. This is snapshot synchronization rather than real-time per-record merging: editing the same data simultaneously on multiple devices can cause conflicts or overwrite an earlier snapshot.

The reminder service independently stores reminders, recipient emails and sent keys in a JSON file. A separate persistent volume is configured for it in Docker Compose.

### Repository structure

```text
toduks/
├── src/
│   ├── App.jsx           Main task and reward screens
│   ├── Auth.jsx          Authentication and password recovery
│   ├── Task.jsx          Task cards, task editor and subtasks
│   ├── data.js           Business rules and data normalization
│   ├── touchReorder.js   Long-press task reordering
│   ├── cloud.js          Local copy and cloud synchronization
│   ├── supabase.js       Supabase client
│   ├── Streak.jsx        Recurrence picker and streak calendar
│   ├── History.jsx       Duks transaction history
│   ├── Profile.jsx       Account management
│   ├── Settings.jsx      Preferences, categories and backup
│   ├── i18n.js           Portuguese / English translations
│   ├── Install.jsx       PWA installation prompts
│   ├── prefs.js          Device preferences
│   └── ui.jsx            Shared UI components
├── public/               Logo, duks icon and PWA icons
├── landing/              Product landing page
├── server/
│   ├── main.py           Reminder API and scheduling worker
│   ├── test_reminders.py Reminder scheduling tests
│   ├── pyproject.toml    Python dependencies
│   └── uv.lock           Locked Python dependencies
├── tests/tasks.test.js   JavaScript business-rule tests
├── android/              Capacitor Android project
├── supabase.sql          Data table and RLS policies
├── supabase-account.sql  Account deletion function
├── vite.config.js        Vite, PWA and development proxy
├── compose.yaml          Local Docker services
└── .github/workflows/    Android APK automation
```

## Local development

### Prerequisites

- Git.
- Node.js 24 recommended (the version used in the Android CI workflow), plus npm.
- Python 3.11+ and [uv](https://docs.astral.sh/uv/) if you need email reminders or Python tests.
- A Supabase project.
- An SMTP account and its app password for email reminders.
- Docker and Docker Compose only if using containers.

### 1. Clone the repository

```bash
git clone https://github.com/carlosfdsn/toduks.git
cd toduks
npm ci
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com/).
2. In the SQL Editor of a new project, run [supabase.sql](supabase.sql) to create the data table and Row Level Security policies.
3. Run [supabase-account.sql](supabase-account.sql) to enable the authenticated account-deletion function.
4. In Authentication → URL Configuration, set the development Site URL to `http://localhost:5173` and configure any production/redirect URLs you use.
5. Obtain the project URL and publishable key. Keep email confirmation enabled in production.

Do not rerun the initial table-creation script blindly on an existing database; inspect the current schema first.

### 3. Create environment files

Linux/macOS/Git Bash:

```bash
cp .env.example .env.local
cp server/.env.example server/.env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
Copy-Item server/.env.example server/.env
```

Fill in the variables with your project's values:

| File | Variable | Purpose |
| --- | --- | --- |
| `.env.local` | `VITE_SUPABASE_URL` | Supabase project URL |
| `.env.local` | `VITE_SUPABASE_PUBLISHABLE_KEY` | Public client key |
| `server/.env` | `SUPABASE_URL` | Same project URL |
| `server/.env` | `SUPABASE_PUBLISHABLE_KEY` | Same publishable key |
| `server/.env` | `SMTP_USER` | Sender email |
| `server/.env` | `SMTP_PASSWORD` | SMTP app password |
| `server/.env` | `SMTP_HOST` | Optional, defaults to `smtp.gmail.com` (SSL port 465) |
| `server/.env` | `SEND_HOUR` | Default hour for reminders without time (8) |
| `server/.env` | `DB_PATH` | Optional path to the reminder JSON file |

For Gmail, use an app password when supported by your account, not your ordinary account password. Do not commit these local configuration files.

### 4. Start the frontend

```bash
npm run dev
```

Open [localhost:5173](http://localhost:5173/). This is enough to use tasks and rewards once Supabase is configured.

### 5. Start the reminder service (optional)

In another terminal:

```bash
cd server
uv sync --locked
uv run --env-file .env uvicorn main:app --host 127.0.0.1 --port 8000
```

Vite's development proxy forwards `/api` requests to the local FastAPI service. The API authenticates a Supabase access token and derives the recipient from the authenticated user's email.

### 6. Run with Docker

After configuring both environment files:

```bash
docker compose --env-file .env.local up --build -d
docker compose --env-file .env.local logs -f
```

Open [localhost:5173](http://localhost:5173/). The Nginx frontend proxies `/api` to the reminder container. The default Docker time zone is `America/Sao_Paulo`; override it with `TZ` in `.env.local` if needed.

Stop the services:

```bash
docker compose --env-file .env.local down
```

The `reminders` Docker volume preserves reminder data across normal restarts. Do not remove it unless you intend to delete that data.

## Deployment and Android

### Web deployment

```bash
npm run build
npm run preview
```

The frontend build is generated in `dist/`. Configure the two `VITE_SUPABASE_*` variables at build time. Serve the static output over HTTPS and ensure Supabase authentication redirect URLs match the published domain.

The local preview is for checking the frontend build, not a production reminder service. A static hosting deployment alone does not run the FastAPI reminder worker. To enable email delivery in production, run that worker separately and route the frontend's `/api/reminders` path to it through a correctly configured reverse proxy.

### Android development

The repository includes a Capacitor Android project (`com.carlosfdsn.toduks`, minimum SDK 24). For the same toolchain used in CI, use Node.js 24, JDK 21, Android SDK 36 and Android build-tools 36.0.0.

```bash
npm ci
npm run build
npx cap sync android
cd android
chmod +x gradlew
./gradlew assembleDebug
```

On Windows, run `gradlew.bat assembleDebug` from the Android directory. The output is `android/app/build/outputs/apk/debug/app-debug.apk` relative to the repository root.

GitHub Actions builds and publishes an installable debug APK on selected changes to `main` or manual workflow runs. See [Android APK workflow](.github/workflows/android-apk.yml) and [Releases](https://github.com/carlosfdsn/toduks/releases). Configure GitHub repository variables for your own Supabase instance when building from a fork.

The native wrapper uses the same web interface. The current relative reminder API path requires a reachable backend integration; a bundled APK does not automatically provide one.

## Tests

### Frontend business rules

```bash
npm ci
npm test
npm run build
```

The Node test suite covers subtask CRUD, recurrence, automatic/manual ordering, time-field normalization, priority rewards, streak bonuses, balance reversals and legacy data compatibility.

### Python reminder service

```bash
cd server
uv sync --locked
uv run python -m unittest -v test_reminders
```

The Python tests exercise scheduling by minute and time zone, recurring dates, duplicate suppression, rescheduling, validation and legacy reminders. They use mocked stored data and do not send real emails.

For manual verification, create a task, change its priority, complete and reopen it, reorder tasks, reload the application, and check the reward balance and persisted data. Verify real SMTP delivery separately on your configured server.

## Security, privacy and limitations

- Supabase Row Level Security restricts application-data rows to the authenticated owner. The publishable key is intended for client use; never expose a Supabase secret/service-role key or SMTP credentials.
- Task and reward data are also cached locally on the device. Protect shared devices, sign out when appropriate and export backups before resetting data.
- The current reward calculations run in the browser. Duks are not a tamper-proof financial ledger or a transferable currency.
- Cloud sync writes snapshots, not a conflict-free collaborative database. Avoid simultaneous edits and keep backups.
- Offline access requires a previously loaded app and locally available account data; first-time sign-in and cloud synchronization require connectivity.
- The transaction history retains up to 200 entries. Export JSON for your own backups.
- Reminders are currently **email-based**, not native push notifications. The FastAPI worker must stay online, have working SMTP credentials and receive the user's schedule. It checks every minute; delivery can occur shortly after the selected time. Older date-only reminders use the server's configured default hour. Missed one-time reminders can be sent when the server returns.
- Timed email reminders use the device's time zone recorded when they are configured. The JSON reminder store and worker are intended for a small single-instance deployment, not a distributed scheduling service.
- A reward's real-world price is entered manually. Toduks does not automatically purchase rewards or transfer money.
- No license file is currently included in the repository. Public visibility does not by itself establish permission to redistribute or relicense the code.

## Troubleshooting

| Symptom | Suggested action |
| --- | --- |
| App cannot load data or sign in | Check the Supabase URL/key, email confirmation, schema and redirect configuration. |
| Changes do not appear on another device | Reconnect, wait for synchronization, check the sync warning and export a backup if needed. |
| Environment changes have no effect | Restart Vite for development or rebuild the deployed frontend. |
| Email reminder not received | Confirm the reminder date/time, backend availability, `/api` routing, SMTP credentials and spam folder. Inspect server logs. |
| Account deletion requires setup | Apply `supabase-account.sql` to the configured project. |
| PWA installation is unavailable | Use a compatible browser and HTTPS, and check whether the app is already installed. |
| Android APK is outdated | Check the latest successful workflow and release; README-only changes do not trigger an APK rebuild. |

## Contributing

Ideas, bug reports and constructive improvements are welcome through [GitHub Issues](https://github.com/carlosfdsn/toduks/issues).

When proposing a change, explain the problem, the intended outcome, the relevant test cases and any effect on stored data. Keep the Portuguese and English documentation aligned, and run the tests before opening a pull request.

Possible future directions, **not current features**, include improved conflict handling and synchronization, richer task views, native notifications, and more robust reminder storage and delivery.

## Author

Developed by [carlosfdsn](https://github.com/carlosfdsn).

[Toduks repository](https://github.com/carlosfdsn/toduks) · [Issues](https://github.com/carlosfdsn/toduks/issues) · [Releases](https://github.com/carlosfdsn/toduks/releases)
