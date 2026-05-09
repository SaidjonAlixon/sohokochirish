from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import httpx


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

TELEGRAM_BOT_TOKEN = os.environ.get('TELEGRAM_BOT_TOKEN', '')
TELEGRAM_CHAT_ID = os.environ.get('TELEGRAM_CHAT_ID', '')

app = FastAPI(title="SOOHOW CENTRAL ASIA API")
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


class QuoteRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=4, max_length=40)
    email: Optional[str] = None
    company: Optional[str] = None
    product_name: Optional[str] = None
    product_model: Optional[str] = None
    quantity: Optional[str] = None
    message: Optional[str] = None


class ContactRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=4, max_length=40)
    email: Optional[str] = None
    subject: Optional[str] = None
    message: str = Field(..., min_length=1, max_length=4000)


class LeadResponse(BaseModel):
    id: str
    status: str
    telegram_sent: bool
    created_at: str


# ---------- Telegram helper ----------
async def send_to_telegram(text: str) -> bool:
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        logger.warning("Telegram credentials missing — skipping send.")
        return False
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": TELEGRAM_CHAT_ID,
        "text": text,
        "parse_mode": "HTML",
        "disable_web_page_preview": True,
    }
    try:
        async with httpx.AsyncClient(timeout=10.0) as cx:
            r = await cx.post(url, json=payload)
            if r.status_code == 200 and r.json().get("ok"):
                return True
            logger.error(f"Telegram error {r.status_code}: {r.text}")
            return False
    except Exception as e:
        logger.exception(f"Telegram exception: {e}")
        return False


def _fmt_quote(q: QuoteRequest, ts: str) -> str:
    return (
        "🏭 <b>NEW QUOTE REQUEST — SOOHOW CENTRAL ASIA</b>\n\n"
        f"📅 <b>Date:</b> {ts}\n"
        f"👤 <b>Name:</b> {q.full_name}\n"
        f"📞 <b>Phone:</b> {q.phone}\n"
        f"🏢 <b>Company:</b> {q.company or '—'}\n"
        f"📧 <b>Email:</b> {q.email or '—'}\n"
        f"🔬 <b>Product:</b> {q.product_name or '—'} {('('+q.product_model+')') if q.product_model else ''}\n"
        f"📦 <b>Quantity:</b> {q.quantity or '—'}\n"
        f"💬 <b>Message:</b> {q.message or '—'}\n"
        "🌐 <b>Source:</b> soohowcentralasia.com"
    )


def _fmt_contact(c: ContactRequest, ts: str) -> str:
    return (
        "📨 <b>NEW CONTACT MESSAGE — SOOHOW CENTRAL ASIA</b>\n\n"
        f"📅 <b>Date:</b> {ts}\n"
        f"👤 <b>Name:</b> {c.full_name}\n"
        f"📞 <b>Phone:</b> {c.phone}\n"
        f"📧 <b>Email:</b> {c.email or '—'}\n"
        f"📝 <b>Subject:</b> {c.subject or '—'}\n"
        f"💬 <b>Message:</b> {c.message}\n"
        "🌐 <b>Source:</b> soohowcentralasia.com"
    )


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "SOOHOW CENTRAL ASIA API", "status": "ok"}


@api_router.get("/health")
async def health():
    return {
        "status": "ok",
        "telegram_configured": bool(TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID),
    }


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    obj = StatusCheck(client_name=input.client_name)
    doc = obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    rows = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for r in rows:
        if isinstance(r.get('timestamp'), str):
            r['timestamp'] = datetime.fromisoformat(r['timestamp'])
    return rows


@api_router.post("/quote-request", response_model=LeadResponse)
async def quote_request(payload: QuoteRequest):
    lead_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    ts = now.strftime("%Y-%m-%d %H:%M UTC")
    doc = {
        "id": lead_id,
        "type": "quote",
        "created_at": now.isoformat(),
        **payload.model_dump(),
    }
    await db.leads.insert_one(doc)
    sent = await send_to_telegram(_fmt_quote(payload, ts))
    await db.leads.update_one({"id": lead_id}, {"$set": {"telegram_sent": sent}})
    return LeadResponse(id=lead_id, status="received", telegram_sent=sent, created_at=now.isoformat())


@api_router.post("/contact", response_model=LeadResponse)
async def contact(payload: ContactRequest):
    lead_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    ts = now.strftime("%Y-%m-%d %H:%M UTC")
    doc = {
        "id": lead_id,
        "type": "contact",
        "created_at": now.isoformat(),
        **payload.model_dump(),
    }
    await db.leads.insert_one(doc)
    sent = await send_to_telegram(_fmt_contact(payload, ts))
    await db.leads.update_one({"id": lead_id}, {"$set": {"telegram_sent": sent}})
    return LeadResponse(id=lead_id, status="received", telegram_sent=sent, created_at=now.isoformat())


@api_router.get("/leads", response_model=List[dict])
async def list_leads(limit: int = 100):
    rows = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return rows


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
