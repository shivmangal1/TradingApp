import asyncio
from collections import defaultdict
from typing import Callable, Awaitable

_subscribers: dict[str, list[Callable]] = defaultdict(list)


class EventBus:
    def __init__(self):
        self._subs: dict[str, list[Callable]] = defaultdict(list)

    def subscribe(self, event: str, handler: Callable[..., Awaitable]) -> None:
        self._subs[event].append(handler)

    def unsubscribe(self, event: str, handler: Callable) -> None:
        self._subs[event] = [h for h in self._subs[event] if h != handler]

    async def publish(self, event: str, data: dict) -> None:
        for handler in list(self._subs[event]):
            try:
                await handler(data)
            except Exception:
                pass  # isolate handler failures


_bus: EventBus | None = None


def get_event_bus() -> EventBus:
    global _bus
    if _bus is None:
        _bus = EventBus()
    return _bus
