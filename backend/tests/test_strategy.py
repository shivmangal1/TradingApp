import pytest
from collections import deque
from app.engine.strategy import SMAStrategy


def make_strategy(fast=3, slow=6):
    return SMAStrategy(symbol="TEST", fast_window=fast, slow_window=slow, quantity=1)


def feed_prices(strategy, prices):
    """Feed a list of prices and return all non-None signals."""
    signals = []
    for p in prices:
        sig = strategy.on_tick(p)
        if sig:
            signals.append((p, sig))
    return signals


class TestSMAStrategy:
    def test_no_signal_before_slow_window_filled(self):
        s = make_strategy(fast=3, slow=6)
        # Feed fewer prices than slow window
        for p in [100, 101, 102, 103, 104]:
            assert s.on_tick(p) is None

    def test_buy_signal_on_golden_cross(self):
        s = make_strategy(fast=3, slow=6)
        # Prices going down then sharply up → golden cross
        prices = [100, 99, 98, 97, 96, 95, 96, 97, 98, 99, 100, 105, 110, 115]
        signals = feed_prices(s, prices)
        buy_signals = [sig for _, sig in signals if sig == "BUY"]
        assert len(buy_signals) >= 1, "Expected at least one BUY signal on uptrend"

    def test_sell_signal_on_death_cross(self):
        s = make_strategy(fast=3, slow=6)
        # Prices going up then sharply down → death cross
        prices = [100, 101, 102, 103, 104, 105, 104, 103, 102, 101, 100, 95, 90, 85]
        signals = feed_prices(s, prices)
        sell_signals = [sig for _, sig in signals if sig == "SELL"]
        assert len(sell_signals) >= 1, "Expected at least one SELL signal on downtrend"

    def test_invalid_windows_raise(self):
        with pytest.raises(ValueError):
            SMAStrategy(symbol="X", fast_window=10, slow_window=5)

    def test_sma_values_correct(self):
        s = make_strategy(fast=3, slow=6)
        prices = [10.0, 20.0, 30.0, 40.0, 50.0, 60.0]
        for p in prices:
            s.on_tick(p)
        smas = s.get_smas()
        # fast SMA(3) of last 3: (40+50+60)/3 = 50
        assert abs(smas["fast"] - 50.0) < 1e-6
        # slow SMA(6) of all 6: (10+20+30+40+50+60)/6 = 35
        assert abs(smas["slow"] - 35.0) < 1e-6

    def test_prices_buffer_bounded(self):
        s = make_strategy(fast=3, slow=6)
        for i in range(100):
            s.on_tick(float(i))
        smas = s.get_smas()
        assert len(smas["prices"]) == 6  # deque maxlen == slow_window
