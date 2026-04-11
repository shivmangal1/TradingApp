from abc import ABC, abstractmethod
from collections import deque
from typing import Optional


class Strategy(ABC):
    """Base class for all trading strategies."""

    def __init__(self, symbol: str, quantity: int = 1):
        self.symbol = symbol
        self.quantity = quantity
        self.is_running = False

    @abstractmethod
    def on_tick(self, price: float) -> Optional[str]:
        """Process a price tick. Returns 'BUY', 'SELL', or None."""

    def start(self):
        self.is_running = True

    def stop(self):
        self.is_running = False


class SMAStrategy(Strategy):
    """
    Simple Moving Average crossover strategy.

    Generates a BUY signal when the fast SMA crosses above the slow SMA,
    and a SELL signal when the fast SMA crosses below the slow SMA.
    """

    def __init__(
        self,
        symbol: str,
        fast_window: int = 5,
        slow_window: int = 20,
        quantity: int = 1,
    ):
        super().__init__(symbol, quantity)
        if fast_window >= slow_window:
            raise ValueError("fast_window must be less than slow_window")
        self.fast_window = fast_window
        self.slow_window = slow_window
        self._prices: deque[float] = deque(maxlen=slow_window)
        self._prev_fast_sma: Optional[float] = None
        self._prev_slow_sma: Optional[float] = None

    def _sma(self, n: int) -> Optional[float]:
        if len(self._prices) < n:
            return None
        window = list(self._prices)[-n:]
        return sum(window) / n

    def get_smas(self) -> dict:
        return {
            "fast": self._sma(self.fast_window),
            "slow": self._sma(self.slow_window),
            "prices": list(self._prices),
        }

    def on_tick(self, price: float) -> Optional[str]:
        self._prices.append(price)

        fast = self._sma(self.fast_window)
        slow = self._sma(self.slow_window)

        signal = None

        if fast is not None and slow is not None:
            if self._prev_fast_sma is not None and self._prev_slow_sma is not None:
                # Golden cross: fast crosses above slow → BUY
                if self._prev_fast_sma <= self._prev_slow_sma and fast > slow:
                    signal = "BUY"
                # Death cross: fast crosses below slow → SELL
                elif self._prev_fast_sma >= self._prev_slow_sma and fast < slow:
                    signal = "SELL"

        if fast is not None:
            self._prev_fast_sma = fast
        if slow is not None:
            self._prev_slow_sma = slow

        return signal
