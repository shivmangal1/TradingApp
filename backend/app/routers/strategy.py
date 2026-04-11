import asyncio
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import StrategyConfig
from ..engine.strategy import SMAStrategy
from ..engine.event_bus import get_event_bus
from ..engine.market_data import SYMBOLS
from ..broker.base import BrokerAdapter
from ..broker.factory import get_configured_broker

router = APIRouter(prefix="/api/strategy", tags=["strategy"])

# Active strategy instance held in memory
_active_strategy: Optional[SMAStrategy] = None
_strategy_task: Optional[asyncio.Task] = None
_active_broker: Optional[BrokerAdapter] = None


class StrategyConfigIn(BaseModel):
    strategy_name: str = "SMA Crossover"
    symbol: str = "RELIANCE"
    fast_window: int = 5
    slow_window: int = 20
    quantity: int = 1


class StrategyConfigOut(StrategyConfigIn):
    id: int
    is_active: bool


async def _run_strategy(strategy: SMAStrategy, broker: BrokerAdapter):
    """Subscribe to tick events and forward signals to the broker."""
    bus = get_event_bus()

    async def on_tick(tick: dict):
        if tick.get("symbol") != strategy.symbol:
            return
        signal = strategy.on_tick(tick["price"])
        if signal:
            await broker.place_order(
                symbol=strategy.symbol,
                order_type=signal,
                quantity=strategy.quantity,
                strategy="SMA Crossover",
            )

    bus.subscribe("tick", on_tick)
    try:
        while strategy.is_running:
            await asyncio.sleep(0.1)
    finally:
        bus.unsubscribe("tick", on_tick)


@router.get("/config", response_model=Optional[StrategyConfigOut])
def get_strategy_config(db: Session = Depends(get_db)):
    config = db.query(StrategyConfig).order_by(StrategyConfig.id.desc()).first()
    if not config:
        return None
    return StrategyConfigOut(
        id=config.id,
        strategy_name=config.strategy_name,
        symbol=config.symbol,
        fast_window=config.fast_window,
        slow_window=config.slow_window,
        quantity=config.quantity,
        is_active=config.is_active,
    )


@router.post("/config", response_model=StrategyConfigOut)
def save_strategy_config(payload: StrategyConfigIn, db: Session = Depends(get_db)):
    if payload.fast_window >= payload.slow_window:
        raise HTTPException(400, "fast_window must be less than slow_window")
    config = StrategyConfig(
        strategy_name=payload.strategy_name,
        symbol=payload.symbol,
        fast_window=payload.fast_window,
        slow_window=payload.slow_window,
        quantity=payload.quantity,
        is_active=False,
    )
    db.add(config)
    db.commit()
    db.refresh(config)
    return StrategyConfigOut(
        id=config.id,
        strategy_name=config.strategy_name,
        symbol=config.symbol,
        fast_window=config.fast_window,
        slow_window=config.slow_window,
        quantity=config.quantity,
        is_active=config.is_active,
    )


@router.post("/start")
async def start_strategy(db: Session = Depends(get_db)):
    global _active_strategy, _strategy_task, _active_broker

    config = db.query(StrategyConfig).order_by(StrategyConfig.id.desc()).first()
    if not config:
        raise HTTPException(404, "No strategy config found. Save a config first.")

    if _active_strategy and _active_strategy.is_running:
        return {"status": "already running"}

    _active_strategy = SMAStrategy(
        symbol=config.symbol,
        fast_window=config.fast_window,
        slow_window=config.slow_window,
        quantity=config.quantity,
    )
    try:
        broker_name, broker = await get_configured_broker(db)
    except NotImplementedError as exc:
        raise HTTPException(501, str(exc)) from exc
    except Exception as exc:
        raise HTTPException(400, str(exc)) from exc

    if broker_name == "dhan":
        raise HTTPException(501, "Dhan adapter is not implemented yet")

    _active_broker = broker
    _active_strategy.start()
    _strategy_task = asyncio.create_task(_run_strategy(_active_strategy, broker))

    config.is_active = True
    db.commit()

    return {"status": "started", "symbol": config.symbol, "broker": broker_name}


@router.post("/stop")
async def stop_strategy(db: Session = Depends(get_db)):
    global _active_strategy, _strategy_task

    if not _active_strategy or not _active_strategy.is_running:
        return {"status": "not running"}

    _active_strategy.stop()
    if _strategy_task:
        _strategy_task.cancel()
        try:
            await _strategy_task
        except asyncio.CancelledError:
            pass
        _strategy_task = None

    config = db.query(StrategyConfig).order_by(StrategyConfig.id.desc()).first()
    if config:
        config.is_active = False
        db.commit()

    return {"status": "stopped"}


@router.get("/status")
def strategy_status():
    if _active_strategy and _active_strategy.is_running:
        smas = _active_strategy.get_smas()
        return {
            "running": True,
            "symbol": _active_strategy.symbol,
            "fast_sma": smas["fast"],
            "slow_sma": smas["slow"],
            "price_count": len(smas["prices"]),
        }
    return {"running": False}
