from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Order, OrderStatus, OrderType
from ..engine.market_data import get_current_price
from ..engine.order_manager import get_order_manager
from ..engine.event_bus import get_event_bus
from ..broker.factory import get_configured_broker

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderIn(BaseModel):
    symbol: str
    order_type: str  # BUY | SELL
    quantity: int
    price: Optional[float] = None


class OrderOut(BaseModel):
    id: int
    symbol: str
    order_type: str
    quantity: int
    price: Optional[float]
    fill_price: Optional[float]
    status: str
    strategy: Optional[str]
    created_at: str
    updated_at: str


@router.get("", response_model=list[OrderOut])
def list_orders():
    manager = get_order_manager()
    return manager.get_orders()


@router.post("", response_model=OrderOut)
async def place_order(payload: OrderIn, db: Session = Depends(get_db)):
    if payload.order_type not in ("BUY", "SELL"):
        raise HTTPException(400, "order_type must be BUY or SELL")
    if payload.quantity <= 0:
        raise HTTPException(400, "quantity must be positive")

    try:
        broker_name, broker = await get_configured_broker(db)
    except NotImplementedError as exc:
        raise HTTPException(501, str(exc)) from exc
    except Exception as exc:
        raise HTTPException(400, str(exc)) from exc

    # Keep strict symbol checks for paper mode because prices come from local feed.
    if broker_name == "paper":
        current_price = get_current_price(payload.symbol)
        if current_price == 0:
            raise HTTPException(400, f"Unknown symbol: {payload.symbol}")

    try:
        order = await broker.place_order(
            symbol=payload.symbol,
            order_type=payload.order_type,
            quantity=payload.quantity,
            price=payload.price,
        )
    except NotImplementedError as exc:
        raise HTTPException(501, str(exc)) from exc
    except Exception as exc:
        raise HTTPException(400, str(exc)) from exc

    # Persist to SQLite for history
    db_order = Order(
        symbol=order["symbol"],
        order_type=order["order_type"],
        quantity=order["quantity"],
        price=order.get("price"),
        fill_price=order.get("fill_price"),
        status=order["status"],
        strategy=order.get("strategy"),
    )
    db.add(db_order)
    db.commit()

    return order


@router.get("/history", response_model=list[dict])
def order_history(db: Session = Depends(get_db)):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    return [
        {
            "id": o.id,
            "symbol": o.symbol,
            "order_type": o.order_type,
            "quantity": o.quantity,
            "price": o.price,
            "fill_price": o.fill_price,
            "status": o.status,
            "strategy": o.strategy,
            "created_at": o.created_at.isoformat(),
            "updated_at": o.updated_at.isoformat(),
        }
        for o in orders
    ]
