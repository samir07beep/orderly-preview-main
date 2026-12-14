# Phase 4 API tests: /api/board/* (DEX leaderboard) and /api/explorer/* (Blockscout proxy)
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
DEX_API = "https://dex-api.orderly.network"
EXPLORER = "https://explorer.orderly.network/api/v2"
T = 30


def get(path, **params):
    return requests.get(f"{BASE_URL}{path}", params=params or None, timeout=T)


# ---------- Board leaderboard ----------
# NOTE: upstream sort=fee orders by totalBrokerFee (builder revenue), not totalFee
class TestBoardLeaderboard:
    def test_default_shape(self):
        r = get("/api/board/leaderboard")
        assert r.status_code == 200
        d = r.json()
        assert d["sort"] == "volume" and d["period"] == "30d" and d["offset"] == 0 and d["limit"] == 20
        assert len(d["items"]) == 20
        assert d["total"] > 100
        assert d["source"] in ("live", "cached")
        assert d["updated_at"]
        assert "base64" not in r.text and "data:image" not in r.text
        for it in d["items"]:
            if it["logo_url"]:
                assert it["logo_url"].startswith("/api/board/image/")
            if it["banner_url"]:
                assert it["banner_url"].startswith("/api/board/image/")

    @pytest.mark.parametrize("sort,period", [("volume", "30d"), ("fee", "today"), ("pnl", "weekly"), ("volume", "90d"), ("fee", "daily")])
    def test_matches_upstream(self, sort, period):
        ours = get("/api/board/leaderboard", sort=sort, period=period).json()
        up = requests.get(f"{DEX_API}/api/leaderboard", params={"sort": sort, "period": period, "limit": 20, "offset": 0}, timeout=T).json()
        assert ours["items"][0]["broker_id"] == up["data"][0]["brokerId"]
        assert ours["total"] == up["meta"]["total"]
        key = {"volume": "totalVolume", "fee": "totalBrokerFee", "pnl": "totalPnl"}[sort]
        okey = {"volume": "total_volume", "fee": "total_broker_fee", "pnl": "total_pnl"}[sort]
        a, b = ours["items"][0][okey] or 0, up["data"][0][key] or 0
        assert abs(a - b) <= max(1.0, abs(b) * 0.05)
        vals = [x[okey] or 0 for x in ours["items"]]
        assert vals == sorted(vals, reverse=True)

    def test_offset_page2(self):
        p1 = get("/api/board/leaderboard", offset=0).json()
        p2 = get("/api/board/leaderboard", offset=20).json()
        assert p2["offset"] == 20 and len(p2["items"]) == 20
        assert not ({x["broker_id"] for x in p1["items"]} & {x["broker_id"] for x in p2["items"]})

    @pytest.mark.parametrize("sort", ["volume", "fee", "pnl"])
    def test_all_pages_load_incl_anonymous_rows(self, sort):
        # Upstream anonymous (stealth) rows have no brokerId; every page must still return 200
        total = get("/api/board/leaderboard", sort=sort, period="30d").json()["total"]
        bad = [o for o in range(0, total, 20) if get("/api/board/leaderboard", sort=sort, period="30d", offset=o).status_code != 200]
        assert not bad, f"pages failing (offset): {bad}"

    @pytest.mark.parametrize("params", [{"sort": "bogus"}, {"period": "1y"}, {"offset": -1}])
    def test_invalid_params_422(self, params):
        assert get("/api/board/leaderboard", **params).status_code == 422


# ---------- Board images / stats / detail ----------
class TestBoardOther:
    def test_logo_and_banner_bytes(self):
        d = get("/api/board/leaderboard").json()
        row = next(x for x in d["items"] if x["logo_url"])
        r = requests.get(BASE_URL + row["logo_url"], timeout=T)
        assert r.status_code == 200 and r.headers["content-type"].startswith("image/") and len(r.content) > 100
        rowb = next((x for x in d["items"] if x["banner_url"]), None)
        if rowb:
            rb = requests.get(BASE_URL + rowb["banner_url"], timeout=T)
            assert rb.status_code == 200 and rb.headers["content-type"].startswith("image/")

    def test_image_unknown_404(self):
        assert get("/api/board/image/no_such_broker_xyz/logo").status_code == 404
        assert get("/api/board/image/vanta_exchange/other").status_code == 422

    def test_stats(self):
        r = get("/api/board/stats", period="30d")
        assert r.status_code == 200
        d = r.json()
        up = requests.get(f"{DEX_API}/api/stats", params={"period": "30d"}, timeout=T).json()
        for k in ("total", "graduated", "demo"):
            assert isinstance(d[k]["allTime"], int) and isinstance(d[k]["new"], int)
        assert abs(d["graduated"]["allTime"] - up["graduated"]["allTime"]) <= 3
        assert get("/api/board/stats", period="xx").status_code == 422

    def test_dex_detail_raydium(self):
        r = get("/api/board/dex/raydium", period="30d")
        assert r.status_code == 200
        d = r.json()
        assert d["dex"]["broker_id"] == "raydium" and d["dex"]["name"] == "Raydium"
        assert d["dex"]["token"] and d["dex"]["token"]["symbol"] == "RAY"
        assert d["dex"]["x_link"] and d["dex"]["telegram_link"]
        assert len(d["daily"]) > 5 and "date" in d["daily"][0]
        assert "data:image" not in r.text

    def test_dex_unknown_404(self):
        r = get("/api/board/dex/nope_broker_xyz_123")
        assert r.status_code == 404 and r.json()["detail"] == "DEX not found"
        assert get("/api/board/dex/bad$name").status_code == 404


# ---------- Explorer proxy ----------
@pytest.fixture(scope="module")
def latest():
    txs = get("/api/explorer/main-page/transactions").json()["data"]
    blocks = get("/api/explorer/main-page/blocks").json()["data"]
    return {"tx": txs[0], "block": blocks[0]}


class TestExplorer:
    @pytest.mark.parametrize("path", ["stats", "stats/charts/transactions", "main-page/blocks", "main-page/transactions", "blocks", "transactions", "tokens"])
    def test_basic_paths(self, path):
        r = get(f"/api/explorer/{path}")
        assert r.status_code == 200
        d = r.json()
        assert set(d) >= {"data", "source", "updated_at"} and d["data"]

    def test_latest_block_close(self, latest):
        up = requests.get(f"{EXPLORER}/main-page/blocks", timeout=T).json()
        assert abs(up[0]["height"] - latest["block"]["height"]) <= 30

    def test_block_tx_address_flow(self, latest):
        n = latest["tx"]["block_number"]
        b = get(f"/api/explorer/blocks/{n}")
        assert b.status_code == 200 and b.json()["data"]["height"] == n
        bt = get(f"/api/explorer/blocks/{n}/transactions")
        assert bt.status_code == 200 and "items" in bt.json()["data"]
        h = latest["tx"]["hash"]
        t = get(f"/api/explorer/transactions/{h}")
        assert t.status_code == 200 and t.json()["data"]["hash"].lower() == h.lower()
        assert get(f"/api/explorer/transactions/{h}/token-transfers").status_code == 200
        a = latest["tx"]["from"]["hash"]
        for p in ("", "/transactions", "/token-transfers", "/counters"):
            assert get(f"/api/explorer/addresses/{a}{p}").status_code == 200, p

    def test_blocks_pagination(self):
        d = get("/api/explorer/blocks").json()["data"]
        npp = d["next_page_params"]
        d2 = get("/api/explorer/blocks", **npp).json()["data"]
        assert d2["items"][0]["height"] < d["items"][0]["height"]

    def test_tokens_pagination_with_null_cursor_values(self):
        # Blockscout tokens cursor contains null fiat_value/market_cap; they must be sent as empty strings
        d = get("/api/explorer/tokens").json()["data"]
        npp = {k: ("" if v is None else str(v).lower() if isinstance(v, bool) else v) for k, v in d["next_page_params"].items()}
        d2 = get("/api/explorer/tokens", **npp).json()["data"]
        assert d2["items"][0]["address_hash"] != d["items"][0]["address_hash"]

    def test_token_detail(self):
        toks = get("/api/explorer/tokens").json()["data"]["items"]
        a = toks[0]["address_hash"] if "address_hash" in toks[0] else toks[0]["address"]
        for p in ("", "/transfers", "/holders"):
            assert get(f"/api/explorer/tokens/{a}{p}").status_code == 200, p

    def test_search(self, latest):
        r = get("/api/explorer/search", q=str(latest["block"]["height"]))
        assert r.status_code == 200
        r2 = get("/api/explorer/search", q="0xdeadbeef")
        assert r2.status_code == 200 and r2.json()["data"]["items"] == []

    @pytest.mark.parametrize("path", ["config/json-rpc-url", "../etc/passwd", "smart-contracts/verify", "blocks/abc", "addresses/0x123"])
    def test_not_whitelisted(self, path):
        assert get(f"/api/explorer/{path}").status_code == 404

    def test_nonexistent_entities_404(self):
        assert get("/api/explorer/transactions/0x" + "0" * 61 + "bad").status_code == 404
        assert get("/api/explorer/blocks/999999999999").status_code == 404
        assert get("/api/explorer/addresses/0x" + "0" * 39 + "1").status_code in (200, 404)


class TestOpenAPI:
    def test_openapi_has_phase4(self):
        paths = get("/api/openapi.json").json()["paths"]
        for p in ("/api/board/leaderboard", "/api/board/stats", "/api/board/dex/{broker_id}", "/api/board/image/{broker_id}/{kind}", "/api/explorer/{path}"):
            assert p in paths, p
