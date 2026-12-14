# Phase 5: /api/trade/* (proxy of api.orderly.org) — market, info, candles, trades, funding
import os
import time

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
UP = "https://api.orderly.org"
RES = ["1m", "5m", "15m", "1h", "4h", "1d", "1w"]
SECONDS = {"1m": 60, "5m": 300, "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400, "1w": 604800}


@pytest.fixture(scope="module")
def s():
    return requests.Session()


# Market detail
class TestMarket:
    def test_btc_market_fields(self, s):
        r = s.get(f"{BASE_URL}/api/trade/market/PERP_BTC_USDC", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["symbol"] == "PERP_BTC_USDC"
        assert d["display"]
        for k in ["mark_price", "index_price", "open_24h", "close_24h", "high_24h", "low_24h", "volume_24h", "open_interest", "est_funding_rate"]:
            assert isinstance(d[k], (int, float)), k
        assert isinstance(d["next_funding_time"], int) and d["next_funding_time"] > time.time() * 1000 - 60000
        assert d["source"] in ("live", "cached")
        assert "_id" not in d

    def test_mark_within_half_percent_of_upstream(self, s):
        for _ in range(3):
            ours = s.get(f"{BASE_URL}/api/trade/market/PERP_BTC_USDC", timeout=30).json()["mark_price"]
            up = s.get(f"{UP}/v1/public/futures/PERP_BTC_USDC", timeout=30).json()["data"]["mark_price"]
            assert abs(ours - up) / up < 0.005
            time.sleep(1)

    def test_eth_market(self, s):
        r = s.get(f"{BASE_URL}/api/trade/market/PERP_ETH_USDC", timeout=30)
        assert r.status_code == 200 and r.json()["symbol"] == "PERP_ETH_USDC"

    @pytest.mark.parametrize("sym", ["PERP_FAKE_USDC", "btc", "PERP_BTC_USDT"])
    def test_unknown_market_404(self, s, sym):
        assert s.get(f"{BASE_URL}/api/trade/market/{sym}", timeout=30).status_code == 404


# Market info (ticks / leverage)
class TestInfo:
    def test_btc_info(self, s):
        r = s.get(f"{BASE_URL}/api/trade/info/PERP_BTC_USDC", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["quote_tick"] > 0 and d["base_tick"] > 0
        assert isinstance(d["max_leverage"], int) and d["max_leverage"] >= 1
        up = s.get(f"{UP}/v1/public/info/PERP_BTC_USDC", timeout=30).json()["data"]
        assert d["quote_tick"] == up["quote_tick"] and d["base_tick"] == up["base_tick"]

    def test_info_unknown_404(self, s):
        assert s.get(f"{BASE_URL}/api/trade/info/PERP_FAKE_USDC", timeout=30).status_code == 404


# Candles
class TestCandles:
    @pytest.mark.parametrize("res", RES)
    def test_candles_sorted_and_current(self, s, res):
        r = s.get(f"{BASE_URL}/api/trade/candles", params={"symbol": "PERP_BTC_USDC", "resolution": res, "count": 100}, timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["resolution"] == res
        c = d["candles"]
        assert len(c) > 10
        times = [x["time"] for x in c]
        assert times == sorted(times) and len(set(times)) == len(times)
        step = SECONDS[res]
        now = int(time.time())
        cur = now - now % step
        # weekly bucket alignment may differ upstream (Monday vs epoch)
        assert c[-1]["time"] >= cur - (step if res != "1w" else 7 * 86400), (res, c[-1]["time"], cur)
        for x in c[:3]:
            assert x["low"] <= min(x["open"], x["close"]) and x["high"] >= max(x["open"], x["close"])

    def test_bad_resolution_422(self, s):
        assert s.get(f"{BASE_URL}/api/trade/candles", params={"symbol": "PERP_BTC_USDC", "resolution": "2m"}, timeout=30).status_code == 422

    def test_candles_unknown_symbol_404(self, s):
        assert s.get(f"{BASE_URL}/api/trade/candles", params={"symbol": "PERP_FAKE_USDC", "resolution": "1h"}, timeout=30).status_code == 404

    def test_candles_count_bounds_422(self, s):
        assert s.get(f"{BASE_URL}/api/trade/candles", params={"symbol": "PERP_BTC_USDC", "count": 5}, timeout=30).status_code == 422


# Trades / funding
class TestTradesFunding:
    def test_trades(self, s):
        r = s.get(f"{BASE_URL}/api/trade/trades", params={"symbol": "PERP_BTC_USDC", "limit": 20}, timeout=30)
        assert r.status_code == 200
        t = r.json()["trades"]
        assert 0 < len(t) <= 20
        assert all(x["side"] in ("BUY", "SELL") and x["price"] > 0 and x["size"] > 0 for x in t)

    def test_trades_unknown_404_and_limit_422(self, s):
        assert s.get(f"{BASE_URL}/api/trade/trades", params={"symbol": "PERP_FAKE_USDC"}, timeout=30).status_code == 404
        assert s.get(f"{BASE_URL}/api/trade/trades", params={"symbol": "PERP_BTC_USDC", "limit": 500}, timeout=30).status_code == 422

    def test_funding(self, s):
        r = s.get(f"{BASE_URL}/api/trade/funding", params={"symbol": "PERP_BTC_USDC"}, timeout=30)
        assert r.status_code == 200
        h = r.json()["history"]
        assert 0 < len(h) <= 30 and all(isinstance(x["rate"], (int, float)) for x in h)
        assert s.get(f"{BASE_URL}/api/trade/funding", params={"symbol": "PERP_FAKE_USDC"}, timeout=30).status_code == 404


def test_openapi_lists_trade_routes(s):
    paths = s.get(f"{BASE_URL}/api/openapi.json", timeout=30).json()["paths"]
    for p in ["/api/trade/market/{symbol}", "/api/trade/info/{symbol}", "/api/trade/candles", "/api/trade/trades", "/api/trade/funding"]:
        assert p in paths, p
