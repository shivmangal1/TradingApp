from typing import Optional
from .base import BrokerAdapter


class DhanAdapter(BrokerAdapter):
    """
    Stub adapter for Dhan broker integration.
    Configure real Dhan credentials and replace stub methods with actual API calls.
    See https://dhanhq.co/docs/v2/ for the official Dhan API reference.
    """

    def __init__(self):
        self._connected = False

    async def connect(self, client_id: str, api_key: str) -> bool:
        raise NotImplementedError(
            "Configure real Dhan credentials and implement DhanAdapter.connect(). "
            "See https://dhanhq.co/docs/v2/"
        )

    async def place_order(
        self,
        symbol: str,
        order_type: str,
        quantity: int,
        price: Optional[float] = None,
        strategy: Optional[str] = None,
    ) -> dict:
        raise NotImplementedError("Configure real Dhan credentials")

    async def get_orders(self) -> list[dict]:
        raise NotImplementedError("Configure real Dhan credentials")

    async def cancel_order(self, order_id: str) -> dict:
        raise NotImplementedError("Configure real Dhan credentials")

    def is_connected(self) -> bool:
        return self._connected
