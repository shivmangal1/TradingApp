import pytest
import asyncio
from app.engine.order_manager import PaperOrderManager


@pytest.fixture
def manager():
    return PaperOrderManager()


@pytest.mark.asyncio
async def test_place_order_returns_filled(manager):
    order = await manager.place_order(
        symbol="RELIANCE",
        order_type="BUY",
        quantity=10,
        price=2450.0,
        current_price=2450.0,
    )
    assert order["status"] == "FILLED"
    assert order["symbol"] == "RELIANCE"
    assert order["order_type"] == "BUY"
    assert order["quantity"] == 10
    assert order["fill_price"] == 2450.0


@pytest.mark.asyncio
async def test_fill_price_uses_current_price(manager):
    order = await manager.place_order(
        symbol="TCS",
        order_type="SELL",
        quantity=5,
        price=3800.0,
        current_price=3820.0,  # slippage simulation
    )
    assert order["fill_price"] == 3820.0


@pytest.mark.asyncio
async def test_order_stored_in_manager(manager):
    await manager.place_order("INFY", "BUY", 2, 1500.0, 1500.0)
    await manager.place_order("INFY", "SELL", 2, 1510.0, 1510.0)
    orders = manager.get_orders()
    assert len(orders) == 2


@pytest.mark.asyncio
async def test_order_ids_unique(manager):
    o1 = await manager.place_order("RELIANCE", "BUY", 1, 100.0, 100.0)
    o2 = await manager.place_order("RELIANCE", "BUY", 1, 100.0, 100.0)
    assert o1["id"] != o2["id"]


@pytest.mark.asyncio
async def test_strategy_field_stored(manager):
    order = await manager.place_order(
        symbol="TCS",
        order_type="BUY",
        quantity=1,
        price=None,
        current_price=3800.0,
        strategy="SMA Crossover",
    )
    assert order["strategy"] == "SMA Crossover"


@pytest.mark.asyncio
async def test_cancel_open_order(manager):
    # Paper orders are FILLED immediately, so cancellation should be a no-op
    order = await manager.place_order("RELIANCE", "BUY", 1, 100.0, 100.0)
    result = manager.cancel_order(order["id"])
    # Already FILLED - status should remain FILLED
    assert result["status"] == "FILLED"
