import base64
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import BrokerConfig
from ..config import get_settings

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
