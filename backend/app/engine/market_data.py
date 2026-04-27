import asyncio
import random
import math
from datetime import datetime, timezone
from .event_bus import get_event_bus

SYMBOLS = ["RELIANCE", "TCS", "INFY"]

# Base prices for simulated market data
_BASE_PRICES: dict[str, float] = {
    "RELIANCE": 2450.0,
    "TCS": 3800.0,
    "INFY": 1520.0,
}

# Current prices tracked in memory
_current_prices: dict[str, float] = dict(_BASE_PRICES)

_running = False
_task: asyncio.Task | None = None


def get_current_price(symbol: str) -> float:
    return _current_prices.get(symbol, 0.0)


def _next_price(symbol: str) -> float:
    """Geometric Brownian Motion step for realistic tick simulation."""
    price = _current_prices[symbol]
    mu = 0.0
    sigma = 0.002  # 0.2% vol per tick
    dt = 1.0
    drift = (mu - 0.5 * sigma**2) * dt
    shock = sigma * math.sqrt(dt) * random.gauss(0, 1)
    new_price = round(price * math.exp(drift + shock), 2)
    _current_prices[symbol] = new_price
    return new_price


async def _tick_loop():
    bus = get_event_bus()
    while _running:
        for symbol in SYMBOLS:
            price = _next_price(symbol)
            tick = {
                "type": "tick",
                "symbol": symbol,
                "price": price,
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
            await bus.publish("tick", tick)
        await asyncio.sleep(1)


async def start_market_data():
    global _running, _task
    if _running:
        return
    _running = True
    _task = asyncio.create_task(_tick_loop())


async def stop_market_data():
    global _running, _task
    _running = False
    if _task:
        _task.cancel()
        try:
            await _task
        except asyncio.CancelledError:
            pass
        _task = None
