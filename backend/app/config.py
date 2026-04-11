from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "TradingApp"
    debug: bool = False
    database_url: str = "sqlite:///./trading.db"
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    # Secret key used for XOR obfuscation of stored credentials (demo only).
    # In production replace with proper KMS / vault integration.
    obfuscation_key: str = "tradingapp-demo-key"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


@lru_cache
def get_settings() -> Settings:
    return Settings()
