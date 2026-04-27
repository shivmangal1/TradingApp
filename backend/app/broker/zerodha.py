import asyncio
from typing import Optional, Any

from .base import BrokerAdapter

try:
    from kiteconnect import KiteConnect
except ImportError:  # pragma: no cover - handled at runtime if dependency missing
    KiteConnect = None  # type: ignore[assignment]


class ZerodhaAdapter(BrokerAdapter):
    """Zerodha (Kite Connect) broker adapter."""

    def __init__(self):
        self._connected = False
        self._kite: Optional[Any] = None
        self._api_secret = ""

    def _call_kite(self, snake_name: str, camel_name: str, *args, **kwargs):
        """Call a Kite client method supporting both snake_case and camelCase names."""
        if not self._kite:
            raise RuntimeError("Zerodha adapter is not connected")

        method = getattr(self._kite, snake_name, None)
        if callable(method):
            return method(*args, **kwargs)

        method = getattr(self._kite, camel_name, None)
        if callable(method):
            return method(*args, **kwargs)

        raise RuntimeError(f"Kite client method not found: {snake_name}/{camel_name}")

    async def connect(self, client_id: str, api_key: str) -> bool:
        if KiteConnect is None:
            raise RuntimeError(
                "kiteconnect is not installed. Add it to requirements and install dependencies."
            )
        if not client_id or not api_key:
            raise ValueError("Kite API key and API secret are required")

        # Base interface uses (client_id, api_key); here we map them to
        # (kite_api_key, kite_api_secret) for Zerodha.
        self._kite = KiteConnect(api_key=client_id)
        self._api_secret = api_key
        self._connected = self._kite.access_token is not None
        return True

    def get_login_url(self, redirect_uri: Optional[str] = None) -> str:
        # Node reference uses getLoginURL({ redirect_uri }).
        if redirect_uri:
            try:
                return self._call_kite("get_login_url", "getLoginURL", redirect_uri=redirect_uri)
            except Exception:
                pass

        # Python SDK generally uses login_url().
        return self._call_kite("login_url", "loginURL")

    async def authenticate(self, request_token: str) -> dict:
        if not self._kite:
            raise RuntimeError("Zerodha adapter is not connected")
        if not request_token:
            raise ValueError("request_token is required")

        def _generate_session() -> dict:
            return self._call_kite(
                "generate_session",
                "generateSession",
                request_token,
                api_secret=self._api_secret,
            )

        session = await asyncio.to_thread(_generate_session)
        access_token = session.get("access_token")
        if not access_token:
            raise RuntimeError("Unable to get access token from Zerodha session")

        self._call_kite("set_access_token", "setAccessToken", access_token)
        self._connected = True
        return session

    async def get_holdings(self) -> list[dict]:
        if not self._kite:
            raise RuntimeError("Zerodha adapter is not connected")

        def _get_holdings() -> list[dict]:
            return self._call_kite("holdings", "getHoldings")

        return await asyncio.to_thread(_get_holdings)

    async def place_order(
        self,
        symbol: str,
        order_type: str,
        quantity: int,
        price: Optional[float] = None,
        strategy: Optional[str] = None,
    ) -> dict:
        if not self._kite:
            raise RuntimeError("Zerodha adapter is not connected")
        if not self._connected:
            raise RuntimeError("Zerodha session is not authenticated")

        transaction_type = "BUY" if order_type.upper() == "BUY" else "SELL"
        kite_order_type = "MARKET" if price is None else "LIMIT"

        params = {
            "variety": "regular",
            "exchange": "NSE",
            "tradingsymbol": symbol,
            "transaction_type": transaction_type,
            "quantity": quantity,
            "product": "CNC",
            "order_type": kite_order_type,
        }
        if price is not None:
            params["price"] = price

        def _place_order() -> str:
            return self._call_kite("place_order", "placeOrder", **params)

        order_id = await asyncio.to_thread(_place_order)
        return {
            "id": order_id,
            "symbol": symbol,
            "order_type": transaction_type,
            "quantity": quantity,
            "price": price,
            "fill_price": None,
            "status": "OPEN",
            "strategy": strategy,
        }

    async def get_orders(self) -> list[dict]:
        if not self._kite:
            raise RuntimeError("Zerodha adapter is not connected")
        if not self._connected:
            return []

        def _orders() -> list[dict]:
            return self._call_kite("orders", "getOrders")

        orders = await asyncio.to_thread(_orders)
        return orders if isinstance(orders, list) else []

    async def cancel_order(self, order_id: str) -> dict:
        if not self._kite:
            raise RuntimeError("Zerodha adapter is not connected")
        if not self._connected:
            raise RuntimeError("Zerodha session is not authenticated")

        def _cancel() -> str:
            return self._call_kite(
                "cancel_order",
                "cancelOrder",
                variety="regular",
                order_id=order_id,
            )

        cancelled_order_id = await asyncio.to_thread(_cancel)
        return {"order_id": cancelled_order_id, "status": "CANCELLED"}

    def is_connected(self) -> bool:
        return self._connected
