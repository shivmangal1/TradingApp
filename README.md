# TradingApp — Realtime Algo Trading

A full-stack realtime algorithmic trading application with a **Python FastAPI** backend and **React (Vite)** frontend. Uses simulated market data and paper trading by default; stubbed for Dhan broker integration.

---

## Architecture

```
TradingApp/
├── backend/          # Python FastAPI app
│   ├── app/
│   │   ├── main.py           # App entry point
│   │   ├── config.py         # Settings / env vars
│   │   ├── database.py       # SQLite + SQLAlchemy
│   │   ├── models.py         # DB models
│   │   ├── routers/          # REST & WebSocket endpoints
│   │   ├── broker/           # Broker adapters (Paper, Dhan stub)
│   │   └── engine/           # Market data, event bus, strategy, orders
│   ├── tests/
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/         # React + Vite app
│   ├── src/
│   │   ├── pages/            # Dashboard, BrokerConfig, Strategy, etc.
│   │   ├── components/       # Layout, Sidebar
│   │   ├── hooks/            # useWebSocket
│   │   └── api/              # Fetch-based API client
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

---

## Quick Start

### Option 1 — Docker Compose

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000  
- Backend API: http://localhost:8000  
- API docs: http://localhost:8000/docs  

### Option 2 — Manual (two terminals)

**Terminal 1 — Backend**

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

---

## Features

| Feature | Description |
|---|---|
| Live Price Ticks | Simulated GBM price feed for RELIANCE, TCS, INFY via WebSocket |
| SMA Crossover Strategy | Configurable fast/slow window; generates BUY/SELL signals automatically |
| Paper Trading | Orders filled instantly at current market price — no real money |
| Broker Config | Save broker credentials (base64 obfuscated for demo) |
| Strategy Controls | Start / Stop strategy from UI |
| Indicators Chart | Live recharts line chart with price + fast/slow SMA overlays |
| Order Management | Place manual orders, view live order feed, full history |
| SQLite Persistence | Order history, strategy config, broker config stored locally |

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET/POST | `/api/broker/config` | Get/save broker config |
| GET/POST | `/api/strategy/config` | Get/save strategy params |
| POST | `/api/strategy/start` | Start strategy |
| POST | `/api/strategy/stop` | Stop strategy |
| GET | `/api/strategy/status` | Strategy running status + SMA values |
| GET/POST | `/api/orders` | List / place orders |
| GET | `/api/orders/history` | Full order history from DB |
| WS | `/ws` | WebSocket stream (ticks + order updates) |

---

## Running Tests

```bash
cd backend
pip install -r requirements.txt
pytest tests/ -v
```

---

## WebSocket Message Format

**Tick event:**
```json
{"type": "tick", "symbol": "RELIANCE", "price": 2451.34, "timestamp": "2024-01-01T10:00:00+00:00"}
```

**Order update event:**
```json
{"type": "order_update", "order": {"id": 1, "symbol": "RELIANCE", "order_type": "BUY", "quantity": 1, "fill_price": 2451.34, "status": "FILLED"}}
```

---

## Security Notes

> ⚠️ **Demo / Development only.**  
> Broker credentials are stored with **base64 obfuscation** — this is NOT encryption.  
> For production use:
> - Replace with AWS KMS, HashiCorp Vault, or equivalent
> - Use HTTPS / WSS
> - Add authentication (JWT or OAuth2)
> - Use a production database (PostgreSQL)

---

## Extending

- **Add a new broker**: Implement `BrokerAdapter` in `backend/app/broker/` and register it in the UI dropdown
- **Add a new strategy**: Extend `Strategy` in `backend/app/engine/strategy.py`
- **Real Dhan integration**: Fill in `DhanAdapter` in `backend/app/broker/dhan.py` using the [Dhan API](https://dhanhq.co/docs/v2/)

## http://localhost:8000/docs
## http://localhost:8000/health
