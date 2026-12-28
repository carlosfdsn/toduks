"""Envia por e-mail os lembretes do Toduks. Roda apenas em 127.0.0.1."""
import json, logging, os, smtplib, threading, time, urllib.error, urllib.request
from contextlib import asynccontextmanager
from datetime import date, datetime
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from email.message import EmailMessage
from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel, Field, field_validator

DB = Path(os.getenv("DB_PATH") or Path(__file__).with_name("reminders.json"))
LOCK = threading.Lock()


class Reminder(BaseModel):
    id: str = Field(max_length=40)
    title: str = Field(max_length=300)
    desc: str = Field(default="", max_length=2000)
    date: date
    repeat: list[int] = Field(default_factory=list, max_length=7)
    time: str | None = Field(default=None, pattern=r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")
    timezone: str | None = Field(default=None, max_length=100)

    @field_validator("timezone")
    @classmethod
    def check_timezone(cls, value):
        if value is not None:
            try:
                ZoneInfo(value)
            except (ZoneInfoNotFoundError, ValueError):
                raise ValueError("Fuso horário inválido")
        return value


def load() -> dict:
    if DB.exists():
        data = json.loads(DB.read_text("utf-8"))
        if "users" in data:
            return data
    return {"users": {}, "sent": []}


def save(data: dict) -> None:
    tmp = DB.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False), "utf-8")
    tmp.replace(DB)


def send_email(to: str, r: dict) -> None:
    msg = EmailMessage()
    msg["Subject"] = "Toduks: " + " ".join(r["title"].split())
    msg["From"] = os.environ["SMTP_USER"]
    msg["To"] = to
    local = reminder_now(datetime.now().astimezone(), r)
    day = local.date() if r.get("repeat") else r["date"]
    clock = " " + r["time"] + (f" ({r['timezone']})" if r.get("timezone") else "") if r.get("time") else ""
    msg.set_content(f"Lembrete: {r['title']}\nData: {day}{clock}\n\n{r['desc']}")
    with smtplib.SMTP_SSL(os.getenv("SMTP_HOST", "smtp.gmail.com"), 465, timeout=20) as smtp:
        smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        smtp.send_message(msg)


def reminder_now(now: datetime, r: dict) -> datetime:
    # Legacy date-only reminders retain the configured server time zone.
    if r.get("timezone"):
        try:
            return now.astimezone(ZoneInfo(r["timezone"]))
        except (ZoneInfoNotFoundError, ValueError):
            logging.warning("Fuso horário indisponível: %s", r["timezone"])
    return now.astimezone()


def pending(now: datetime) -> list:
    with LOCK:
        data = load()
    found = []
    for user_id, user in data["users"].items():
        for r in user["reminders"]:
            local = reminder_now(now, r)
            today = local.date().isoformat()
            # An explicit hour and minute supersede SEND_HOUR; older data remains valid.
            clock = r.get("time")
            time_ok = local.strftime("%H:%M") >= clock if clock else local.hour >= int(os.getenv("SEND_HOUR", "8"))
            if r.get("repeat"):
                day = today
                due = r["date"] <= today and (local.weekday() + 1) % 7 in r["repeat"] and time_ok
            else:
                day = r["date"]
                due = day < today or (day == today and time_ok)
            key = f"{user_id}|{r['id']}|{day}"
            if clock:
                key += f"|{clock}|{r.get('timezone') or ''}"
            if due and key not in data["sent"]:
                found.append((key, user["email"], r))
    return found


def send_due(now: datetime) -> None:
    for key, email, r in pending(now):
        try:
            send_email(email, r)
        except Exception:
            logging.exception("Falha ao enviar, nova tentativa em 1 minuto")
            continue
        with LOCK:
            data = load()
            data["sent"].append(key)
            save(data)


def worker() -> None:
    while True:
        send_due(datetime.now().astimezone())
        time.sleep(60)


@asynccontextmanager
async def lifespan(_: FastAPI):
    missing = [v for v in ("SMTP_USER", "SMTP_PASSWORD", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY") if not os.getenv(v)]
    if missing:
        raise RuntimeError(f"Faltam no .env: {', '.join(missing)}")
    threading.Thread(target=worker, daemon=True).start()
    yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])


def current_user(authorization: str = Header(default="")) -> dict:
    """Pergunta ao Supabase de quem é o token. O e-mail nunca vem do corpo da requisição."""
    req = urllib.request.Request(
        os.environ["SUPABASE_URL"].rstrip("/") + "/auth/v1/user",
        headers={"apikey": os.environ["SUPABASE_PUBLISHABLE_KEY"], "Authorization": authorization},
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as res:
            return json.load(res)
    except urllib.error.HTTPError:
        raise HTTPException(401, "Sessão inválida")
    except OSError:
        raise HTTPException(503, "Supabase indisponível")


@app.put("/api/reminders")
def replace_reminders(reminders: list[Reminder], user: dict = Depends(current_user)):
    with LOCK:
        data = load()
        data["users"][user["id"]] = {"email": user["email"], "reminders": [r.model_dump(mode="json") for r in reminders]}
        save(data)
    return {"ok": True}
