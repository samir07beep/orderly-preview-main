import httpx
B = "http://localhost:8001/api"
def g(p): r = httpx.get(B + p, timeout=60); assert r.status_code == 200, (p, r.status_code); return r.json()

def test_vaults_overview_matches_upstream():
    up = httpx.get("https://api-sv.orderly.org/v1/public/strategy_vault/vault/overall_info", timeout=30).json()["data"]
    o = g("/vaults/overview")
    assert abs(o["tvl"] - up["strategy_vaults_tvl"]) / up["strategy_vaults_tvl"] < 0.01
    assert o["count"] == up["strategy_vaults_count"]
    items = g("/vaults")["items"]
    omni = [v for v in items if v["name"] == "Orderly OmniVault"]
    assert omni and omni[0].get("tvl") is not None

def test_vault_detail_and_chart():
    omni = [v for v in g("/vaults")["items"] if v["name"] == "Orderly OmniVault"][0]
    d = g(f"/vaults/{omni['vault_id']}")
    assert d.get("description_html")
    for rng in ("7d", "all_time"):
        r = httpx.get(f"{B}/vaults/{omni['vault_id']}/chart", params={"time_range": rng}, timeout=60)
        assert r.status_code == 200

def test_staking_matches_upstream():
    up = float(httpx.get("https://api.orderly.org/v1/staking/overview", timeout=30).json()["data"]["total_stake"])
    s = g("/staking")
    assert abs(s["total_staked"] - up) / up < 0.01
    assert s.get("valor") and s["history"]

def test_marketplace():
    items = g("/marketplace/plugins")["items"]
    assert len(items) == 12
    d = g(f"/marketplace/plugins/{items[0]['id']}")
    assert d.get("readme_html") is not None and d.get("npmName")

def test_governance():
    items = g("/governance/proposals")["items"]
    assert items[0]["title"].startswith("[Proposal #18] Community Vote to Delist")
    assert all(items[i]["created"] >= items[i+1]["created"] for i in range(len(items)-1))
    closed = [p for p in items if p["state"] == "closed"][0]
    a = g(f"/governance/proposals/{closed['id']}"); b = g(f"/governance/proposals/{closed['id']}")
    assert a["title"] == b["title"] and a.get("scores") is not None
