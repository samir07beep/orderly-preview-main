import httpx

B = "http://localhost:8001/api"
T = 60


def test_board_leaderboard_matches_upstream():
    ours = httpx.get(f"{B}/board/leaderboard", params={"sort": "volume", "period": "30d", "offset": 0}, timeout=T).json()
    up = httpx.get("https://dex-api.orderly.network/api/leaderboard", params={"sort": "volume", "period": "30d"}, timeout=T).json()["data"]
    assert ours["items"][0]["broker_id"] == up[0]["brokerId"]
    a, b = ours["items"][0]["total_volume"], up[0]["totalVolume"]
    assert abs(a - b) / b < 0.01
    assert ours["total"] >= 100


def test_board_sorts_and_pages():
    for s, k in (("fee", "total_broker_fee"), ("pnl", "total_pnl")):
        it = httpx.get(f"{B}/board/leaderboard", params={"sort": s, "period": "30d"}, timeout=T).json()["items"]
        vals = [x[k] for x in it]
        assert vals == sorted(vals, reverse=True), s
    total = httpx.get(f"{B}/board/leaderboard", params={"period": "30d"}, timeout=T).json()["total"]
    for off in range(0, total, 20):
        r = httpx.get(f"{B}/board/leaderboard", params={"period": "30d", "offset": off}, timeout=T)
        assert r.status_code == 200 and r.json()["items"]


def test_board_dex_detail():
    r = httpx.get(f"{B}/board/dex/vanta_exchange", timeout=T)
    assert r.status_code == 200
    d = r.json()["dex"]
    assert d["name"] == "Vanta" and d["x_link"] and d["telegram_link"]


def test_explorer_blocks_fresh():
    ours = httpx.get(f"{B}/explorer/main-page/blocks", timeout=T).json()
    ours = ours["data"] if isinstance(ours, dict) and "data" in ours else ours
    up = httpx.get("https://explorer.orderly.network/api/v2/main-page/blocks", timeout=T).json()
    assert abs(ours[0]["height"] - up[0]["height"]) <= 30
