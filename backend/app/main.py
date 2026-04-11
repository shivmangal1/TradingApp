from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .database import init_db
from .engine.market_data import start_market_data, stop_market_data
from .routers import broker, strategy, orders, websocket as ws_router
from .routers.websocket import setup_event_listeners

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    init_db()
    setup_event_listeners()
    await start_market_data()
    yield
    # Shutdown
    await stop_market_data()


app = FastAPI(
    title="TradingApp API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(broker.router)
app.include_router(strategy.router)
app.include_router(orders.router)
app.include_router(ws_router.router)


@app.get("/health")
def health():
    return {"status": "ok"}
