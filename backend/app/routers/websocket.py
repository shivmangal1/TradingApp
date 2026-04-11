import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from ..engine.event_bus import get_event_bus

router = APIRouter(tags=["websocket"])

# Connected WebSocket clients
_clients: set[WebSocket] = set()


async def _broadcast(data: dict):
    message = json.dumps(data)
    dead = set()
    for ws in list(_clients):
        try:
            await ws.send_text(message)
        except Exception:
            dead.add(ws)
    _clients.difference_update(dead)


def setup_event_listeners():
    """Register event bus handlers to broadcast events to all WS clients."""
    bus = get_event_bus()
    bus.subscribe("tick", _broadcast)
    bus.subscribe("order_update", _broadcast)


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    _clients.add(websocket)
    try:
        while True:
            # Keep connection alive. Only ping/keepalive messages are expected
            # from the client; actual data flows server → client via broadcasts.
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        _clients.discard(websocket)
