# Orderly clone backend regression tests: stats, markets, volume history, newsletter, upstream health, openapi
import os
import time
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")


@pytest.fixture(scope="module")
def s():
    return requests.Session()


# --- Stats (JRN-3) ---
class TestStats:
    def test_stats_shape_and_values(self, s):
        r = s.get(f"{BASE_URL}/api/stats", timeout=30)
        assert r.status_code == 200
        d = r.json()
        for k in ["total_volume", "tvl", "volume_24h", "open_interest", "live_builders", "chains", "stale", "updated_at"]:
            assert k in d
        assert d["total_volume"] > 1e11
        assert isinstance(d["live_builders"], int) and d["live_builders"] > 0
        assert isinstance(d["chains"], int) and d["chains"] > 0
        assert d["tvl"] > 0 and d["volume_24h"] > 0 and d["open_interest"] > 0

    def test_total_volume_within_1pct_of_upstream(self, s):
        up = requests.get("https://api.orderly.org/v1/public/volume/stats", timeout=20).json()["data"]["perp_volume_ltd"]
        ours = s.get(f"{BASE_URL}/api/stats", timeout=30).json()["total_volume"]
        assert abs(ours - up) / up < 0.01


# --- Markets (JRN-12) ---
class TestMarkets:
    def test_markets(self, s):
        r = s.get(f"{BASE_URL}/api/markets", timeout=30)
        assert r.status_code == 200
        d = r.json()
        syms = [m["symbol"] for m in d["rows"]]
        assert "PERP_BTC_USDC" in syms and "PERP_ETH_USDC" in syms
        btc = next(m for m in d["rows"] if m["symbol"] == "PERP_BTC_USDC")
        assert btc["mark_price"] > 0 and btc["display"]
        assert isinstance(d["stale"], bool)


# --- Volume history ---
class TestVolumeHistory:
    @pytest.mark.parametrize("days,exp", [(30, 30), (90, 90), (365, 365)])
    def test_days(self, s, days, exp):
        r = s.get(f"{BASE_URL}/api/volume/history", params={"days": days}, timeout=30)
        assert r.status_code == 200
        pts = r.json()["points"]
        assert len(pts) == exp
        dates = [p["date"] for p in pts]
        assert dates == sorted(dates)

    def test_all(self, s):
        r = s.get(f"{BASE_URL}/api/volume/history", params={"days": 0}, timeout=30)
        assert r.status_code == 200
        assert len(r.json()["points"]) > 365

    def test_invalid_days(self, s):
        assert s.get(f"{BASE_URL}/api/volume/history", params={"days": -1}, timeout=30).status_code == 422


# --- Newsletter (JRN-7/8) ---
class TestNewsletter:
    def test_subscribe_flow(self, s):
        email = f"test_{uuid.uuid4().hex[:10]}@example.com"
        r = s.post(f"{BASE_URL}/api/newsletter", json={"email": email}, timeout=30)
        assert r.status_code == 201
        assert r.json()["message"] == "Thanks for subscribing!"
        r2 = s.post(f"{BASE_URL}/api/newsletter", json={"email": email.upper()}, timeout=30)
        assert r2.status_code == 409
        assert r2.json()["message"] == "You're already subscribed"

    @pytest.mark.parametrize("bad", ["notanemail", "", "a@b", "   "])
    def test_invalid(self, s, bad):
        r = s.post(f"{BASE_URL}/api/newsletter", json={"email": bad}, timeout=30)
        assert r.status_code == 400
        assert r.json()["message"] == "Please enter a valid email"


# --- Upstream health & rate (backend) ---
class TestUpstreamHealth:
    def test_call_count_low_under_load(self, s):
        for _ in range(25):
            s.get(f"{BASE_URL}/api/stats", timeout=30)
            s.get(f"{BASE_URL}/api/markets", timeout=30)
        d = s.get(f"{BASE_URL}/api/health/upstream", timeout=30).json()
        assert d["calls_last_60s"] <= 60
        assert d["ttl_seconds"] == 45


# --- OpenAPI (JRN-16) ---
def test_openapi(s):
    r = s.get(f"{BASE_URL}/api/openapi.json", timeout=30)
    assert r.status_code == 200
    paths = r.json()["paths"]
    for p in ["/api/stats", "/api/markets", "/api/volume/history", "/api/newsletter"]:
        assert p in paths
