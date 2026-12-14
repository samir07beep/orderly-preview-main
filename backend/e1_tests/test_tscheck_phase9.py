import httpx

B = "http://localhost:8001/api"
SRC = "https://explorer.orderly.network/api/v2"
TX = "0x1812545fb7c18bfebc6b44037251d058eff77bd2b2c52bd20e15a324e87802ea"


def g(url, **p):
    r = httpx.get(url, params=p, timeout=40)
    assert r.status_code == 200, (url, r.status_code, r.text[:200])
    j = r.json()
    return j["data"] if url.startswith(B) and isinstance(j, dict) and "data" in j and isinstance(j["data"], dict) else j


def test_tx_logs_internal_match_source():
    for sub in ("logs", "internal-transactions"):
        ours = g(f"{B}/explorer/transactions/{TX}/{sub}")
        src = g(f"{SRC}/transactions/{TX}/{sub}")
        assert len(ours["items"]) == len(src["items"]) > 0 or sub == "logs"
        assert [i.get("index") for i in ours["items"]] == [i.get("index") for i in src["items"]]


def test_stats_lines_sections():
    d = g(f"{B}/explorer-stats/lines")
    secs = d.get("data", d)["sections"]
    assert len(secs) > 0
    cid = secs[0]["charts"][0]["id"]
    for res in ("DAY", "MONTH"):
        g(f"{B}/explorer-stats/lines/{cid}", resolution=res)


def test_deposits_paginate():
    p1 = g(f"{B}/explorer/optimism/deposits")
    p2 = g(f"{B}/explorer/optimism/deposits", **p1["next_page_params"])
    assert p1["items"] and p2["items"] and p1["items"][0] != p2["items"][0]


def test_vault_detail_fields():
    vs = g(f"{B}/vaults")["items"]
    v = g(f"{B}/vaults/{vs[0]['vault_id']}")
    v = v.get("item", v)
    for k in ("lifetime_apy", "share_price", "gate_triggered"):
        assert k in v, k


def test_accounts_total_and_refresh_status():
    a = g(f"{B}/accounts/total")
    assert isinstance(a["total_accounts"], int) and a["total_accounts"] > 100000
    s = g(f"{B}/refresh/status")
    assert s["last_run_at"] and s["next_run_at"] and "blog" in s["results"]
