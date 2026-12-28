"""Envia por e-mail os lembretes do Toduks. Roda apenas em 127.0.0.1."""
import json, logging, os, smtplib, threading, time, urllib.error, urllib.request
from contextlib import asynccontextmanager
from datetime import date, datetime
from email.message import EmailMessage
from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel, Field

DB = Path(os.getenv("DB_PATH") or Path(__file__).with_name("reminders.json"))
LOCK = threading.Lock()


class Reminder(BaseModel):
    id: str = Field(max_length=40)
    title: str = Field(max_length=300)
    desc: str = Field(default="", max_length=2000)
    date: date
    repeat: list[int] = Field(default_factory=list, max_length=7)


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
    msg.set_content(f"Lembrete: {r['title']}\nData: {date.today() if r.get('repeat') else r['date']}\n\n{r['desc']}")
    with smtplib.SMTP_SSL(os.getenv("SMTP_HOST", "smtp.gmail.com"), 465, timeout=20) as smtp:
        smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        smtp.send_message(msg)


def pending(now: datetime) -> list:
    with LOCK:
        data = load()
    today = now.date().isoformat()
    hour_ok = now.hour >= int(os.getenv("SEND_HOUR", "8"))
    found = []
    for user_id, user in data["users"].items():
        for r in user["reminders"]:
            if r.get("repeat"):
                day = today
                due = r["date"] <= today and (now.weekday() + 1) % 7 in r["repeat"] and hour_ok
            else:
                day = r["date"]
                due = day < today or (day == today and hour_ok)
            key = f"{user_id}|{r['id']}|{day}"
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
        send_due(datetime.now())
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
