from datetime import datetime
from sqlalchemy import String, Float, Integer, DateTime, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column
import enum
from .database import Base


class OrderStatus(str, enum.Enum):
    OPEN = "OPEN"
    FILLED = "FILLED"
    CANCELLED = "CANCELLED"


class OrderType(str, enum.Enum):
    BUY = "BUY"
    SELL = "SELL"


class BrokerConfig(Base):
    __tablename__ = "broker_config"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    broker_name: Mapped[str] = mapped_column(String, nullable=False)
    # NOTE: In production use proper encryption (e.g. AWS KMS, HashiCorp Vault).
    # Demo stores base64-obfuscated credentials only - NOT secure for production.
    client_id_obfuscated: Mapped[str] = mapped_column(String, nullable=True)
    api_key_obfuscated: Mapped[str] = mapped_column(String, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )


class StrategyConfig(Base):
    __tablename__ = "strategy_config"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    strategy_name: Mapped[str] = mapped_column(String, nullable=False)
    symbol: Mapped[str] = mapped_column(String, nullable=False, default="RELIANCE")
    fast_window: Mapped[int] = mapped_column(Integer, default=5)
    slow_window: Mapped[int] = mapped_column(Integer, default=20)
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    is_active: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    symbol: Mapped[str] = mapped_column(String, nullable=False)
    order_type: Mapped[str] = mapped_column(SAEnum(OrderType), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    price: Mapped[float] = mapped_column(Float, nullable=True)
    fill_price: Mapped[float] = mapped_column(Float, nullable=True)
    status: Mapped[str] = mapped_column(
        SAEnum(OrderStatus), default=OrderStatus.OPEN, nullable=False
    )
    strategy: Mapped[str] = mapped_column(String, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )
