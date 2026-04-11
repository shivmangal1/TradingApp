from sqlalchemy.orm import Session

from ..config import get_settings
from ..models import BrokerConfig
from .base import BrokerAdapter
from .dhan import DhanAdapter
from .paper import PaperTradingAdapter
from .zerodha import ZerodhaAdapter

_paper_adapter = PaperTradingAdapter()
_dhan_adapter = DhanAdapter()
_zerodha_adapter = ZerodhaAdapter()


def get_zerodha_adapter() -> ZerodhaAdapter:
    return _zerodha_adapter


def _latest_broker_name(db: Session) -> str:
    config = db.query(BrokerConfig).order_by(BrokerConfig.id.desc()).first()
    if not config:
        return "paper"
    return (config.broker_name or "paper").strip().lower()


async def get_configured_broker(db: Session) -> tuple[str, BrokerAdapter]:
    broker_name = _latest_broker_name(db)

    if broker_name == "zerodha":
        settings = get_settings()
        await _zerodha_adapter.connect(settings.kite_api_key, settings.kite_api_secret)
        return broker_name, _zerodha_adapter

    if broker_name == "dhan":
        # Dhan adapter remains a stub until real implementation is added.
        return broker_name, _dhan_adapter

    await _paper_adapter.connect()
    return "paper", _paper_adapter
