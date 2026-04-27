from typing import Optional
from .base import BrokerAdapter
from ..engine.order_manager import get_order_manager
from ..engine.market_data import get_current_price


class PaperTradingAdapter(BrokerAdapter):
    """Paper trading broker - simulates order fills at current market price."""

    def __init__(self):
        self._connected = False

    async def connect(self, client_id: str = "", api_key: str = "") -> bool:
        # No real credentials needed for paper trading
        self._connected = True
        return True

    async def place_order(
        self,
        symbol: str,
        order_type: str,
        quantity: int,
        price: Optional[float] = None,
        strategy: Optional[str] = None,
    ) -> dict:
        manager = get_order_manager()
        current_price = get_current_price(symbol)
        return await manager.place_order(
            symbol=symbol,
            order_type=order_type,
            quantity=quantity,
            price=price,
            current_price=current_price,
            strategy=strategy,
        )

    async def get_orders(self) -> list[dict]:
        return get_order_manager().get_orders()

    async def cancel_order(self, order_id: str) -> dict:
        return get_order_manager().cancel_order(int(order_id)) or {}

    def is_connected(self) -> bool:
        return self._connected
