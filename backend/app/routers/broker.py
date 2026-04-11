import base64
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import BrokerConfig
from ..config import get_settings
from ..broker.factory import get_zerodha_adapter

router = APIRouter(prefix="/api/broker", tags=["broker"])


# ---------------------------------------------------------------------------
# Obfuscation helpers
# NOTE: This is NOT encryption - it is base64 obfuscation for demo purposes.
# In production, use a proper secrets manager (AWS KMS, HashiCorp Vault, etc.)
# ---------------------------------------------------------------------------

def _obfuscate(value: str) -> str:
    """Base64-encode a string for lightweight obfuscation (demo only)."""
    return base64.b64encode(value.encode()).decode()


def _deobfuscate(value: str) -> str:
    """Decode a base64-obfuscated string."""
    try:
        return base64.b64decode(value.encode()).decode()
    except Exception:
        return ""


class BrokerConfigIn(BaseModel):
    broker_name: str
    client_id: Optional[str] = None
    api_key: Optional[str] = None


class BrokerConfigOut(BaseModel):
    id: int
    broker_name: str
    client_id: Optional[str] = None  # returned deobfuscated for UI display


@router.get("/config", response_model=Optional[BrokerConfigOut])
def get_broker_config(db: Session = Depends(get_db)):
    config = db.query(BrokerConfig).order_by(BrokerConfig.id.desc()).first()
    if not config:
        return None
    return BrokerConfigOut(
        id=config.id,
        broker_name=config.broker_name,
        client_id=_deobfuscate(config.client_id_obfuscated or ""),
    )


@router.post("/config", response_model=BrokerConfigOut)
def save_broker_config(payload: BrokerConfigIn, db: Session = Depends(get_db)):
    config = BrokerConfig(
        broker_name=payload.broker_name,
        client_id_obfuscated=_obfuscate(payload.client_id or ""),
        api_key_obfuscated=_obfuscate(payload.api_key or ""),
    )
    db.add(config)
    db.commit()
    db.refresh(config)
    return BrokerConfigOut(
        id=config.id,
        broker_name=config.broker_name,
        client_id=payload.client_id,
    )


@router.get("/zerodha/login-url")
async def zerodha_login_url(db: Session = Depends(get_db)):
    settings = get_settings()
    if not settings.kite_api_key or not settings.kite_api_secret:
        raise HTTPException(400, "Set KITE_API_KEY and KITE_API_SECRET in backend .env")

    adapter = get_zerodha_adapter()
    await adapter.connect(settings.kite_api_key, settings.kite_api_secret)
    return {"login_url": adapter.get_login_url(settings.kite_redirect_uri)}


@router.get("/zerodha/auth")
async def zerodha_auth(request_token: str, db: Session = Depends(get_db)):
    settings = get_settings()
    if not settings.kite_api_key or not settings.kite_api_secret:
        raise HTTPException(400, "Set KITE_API_KEY and KITE_API_SECRET in backend .env")

    adapter = get_zerodha_adapter()
    await adapter.connect(settings.kite_api_key, settings.kite_api_secret)
    session = await adapter.authenticate(request_token)

    return {
        "status": "authenticated",
        "access_token_set": bool(session.get("access_token")),
        "user_name": session.get("user_name"),
        "user_id": session.get("user_id"),
    }


@router.get("/zerodha/status")
def zerodha_status():
    adapter = get_zerodha_adapter()
    return {"logged_in": adapter.is_connected()}


@router.get("/zerodha/holdings")
async def zerodha_holdings(db: Session = Depends(get_db)):
    settings = get_settings()
    if not settings.kite_api_key or not settings.kite_api_secret:
        raise HTTPException(400, "Set KITE_API_KEY and KITE_API_SECRET in backend .env")

    adapter = get_zerodha_adapter()
    await adapter.connect(settings.kite_api_key, settings.kite_api_secret)
    if not adapter.is_connected():
        raise HTTPException(401, "Not authenticated with Zerodha. Use /api/broker/zerodha/auth first.")

    return await adapter.get_holdings()
