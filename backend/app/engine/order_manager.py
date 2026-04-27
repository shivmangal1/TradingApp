import asyncio
import threading
from datetime import datetime, timezone
from typing import Optional
from .event_bus import get_event_bus

_order_id_counter = 0
_order_id_lock = threading.Lock()


def _next_order_id() -> int:
    global _order_id_counter
    with _order_id_lock:
        _order_id_counter += 1
        return _order_id_counter


class PaperOrderManager:
    """
    Simulates order placement and fill for paper trading.
    Orders are filled immediately at the provided current price.
    """

    def __init__(self):
        self._orders: dict[int, dict] = {}

    async def place_order(
        self,
        symbol: str,
        order_type: str,
        quantity: int,
        price: Optional[float],
        current_price: float,
        strategy: Optional[str] = None,
    ) -> dict:
        order_id = _next_order_id()
        fill_price = current_price if current_price else price

        order = {
            "id": order_id,
            "symbol": symbol,
            "order_type": order_type,
            "quantity": quantity,
            "price": price,
            "fill_price": fill_price,
            "status": "FILLED",  # paper orders fill immediately
            "strategy": strategy,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        self._orders[order_id] = order

        bus = get_event_bus()
        await bus.publish("order_update", {"type": "order_update", "order": order})

        return order

    def get_orders(self) -> list[dict]:
        return list(self._orders.values())

    def get_order(self, order_id: int) -> Optional[dict]:
        return self._orders.get(order_id)

    def cancel_order(self, order_id: int) -> Optional[dict]:
        order = self._orders.get(order_id)
        if order and order["status"] == "OPEN":
            order["status"] = "CANCELLED"
            order["updated_at"] = datetime.now(timezone.utc).isoformat()
        return order


_manager: Optional[PaperOrderManager] = None


def get_order_manager() -> PaperOrderManager:
    global _manager
    if _manager is None:
        _manager = PaperOrderManager()
    return _manager
