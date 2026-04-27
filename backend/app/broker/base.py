from abc import ABC, abstractmethod
from typing import Optional


class BrokerAdapter(ABC):
    """Abstract base class for all broker adapters."""

    @abstractmethod
    async def connect(self, client_id: str, api_key: str) -> bool:
        """Establish connection to broker. Returns True on success."""

    @abstractmethod
    async def place_order(
        self,
        symbol: str,
        order_type: str,
        quantity: int,
        price: Optional[float] = None,
        strategy: Optional[str] = None,
    ) -> dict:
        """Place an order. Returns order dict."""

    @abstractmethod
    async def get_orders(self) -> list[dict]:
        """Return list of all orders."""

    @abstractmethod
    async def cancel_order(self, order_id: str) -> dict:
        """Cancel an open order."""

    @abstractmethod
    def is_connected(self) -> bool:
        """Return True if the adapter has an active connection."""
