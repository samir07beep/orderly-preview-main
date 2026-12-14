# Phase 6: Vaults, Staking, Marketplace, Governance API tests
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
S = requests.Session()


def get(path, **params):
    return S.get(f"{API}{path}", params=params, timeout=40)


# ---------- Vaults ----------
class TestVaults:
    def test_overview_matches_upstream(self):
        r = get("/vaults/overview")
        assert r.status_code == 200
        d = r.json()
        up = requests.get("https://api-sv.orderly.org/v1/public/strategy_vault/vault/overall_info", timeout=20).json()["data"]
        assert abs(d["tvl"] - up["strategy_vaults_tvl"]) / up["strategy_vaults_tvl"] < 0.01
        assert d["count"] == 11
        assert isinstance(d["lp_count"], int) and d["source"] in ("live", "cached")

    def test_list_has_12_incl_omnivault(self):
        r = get("/vaults")
        assert r.status_code == 200
        items = r.json()["items"]
        assert len(items) == 12
        omni = [v for v in items if v["name"] == "Orderly OmniVault"]
        assert omni and omni[0]["tvl"] > 0 and omni[0]["apy_30d"] is not None
        assert "_id" not in omni[0]

    def test_detail_and_404(self):
        vid = next(v["vault_id"] for v in get("/vaults").json()["items"] if v["name"] == "Orderly OmniVault")
        r = get(f"/vaults/{vid}")
        assert r.status_code == 200 and r.json()["name"] == "Orderly OmniVault"
        assert r.json()["description_html"]
        assert get("/vaults/0xdeadbeef").status_code == 404
        assert get("/vaults/0xdeadbeef/chart").status_code == 404

    @pytest.mark.parametrize("typ,rng", [("TVL", "24h"), ("TVL", "7d"), ("PNL", "30d"), ("PNL", "all_time"), ("TVL", "all_time")])
    def test_chart(self, typ, rng):
        vid = next(v["vault_id"] for v in get("/vaults").json()["items"] if v["name"] == "Orderly OmniVault")
        r = get(f"/vaults/{vid}/chart", type=typ, range=rng)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["type"] == typ and d["range"] == rng
        assert len(d["points"]) > 0 and {"ts", "value"} <= set(d["points"][0])

    def test_chart_invalid_params(self):
        vid = get("/vaults").json()["items"][0]["vault_id"]
        assert get(f"/vaults/{vid}/chart", type="XYZ").status_code == 422
        assert get(f"/vaults/{vid}/chart", range="1y").status_code == 422


# ---------- Staking ----------
class TestStaking:
    def test_staking(self):
        r = get("/staking")
        assert r.status_code == 200
        d = r.json()
        up = float(requests.get("https://api.orderly.org/v1/staking/overview", timeout=20).json()["data"]["total_stake"])
        assert abs(d["total_staked"] - up) / up < 0.01
        assert d["valor"]["price_usdc"] and d["valor"]["treasury_pool_value"] and d["valor"]["next_settlement_date"]
        assert d["order_price"]
        h = d["history"]
        assert len(h) >= 1 and all("date" in x and "usd_reward" in x for x in h)
        assert [x["date"] for x in h] == sorted(x["date"] for x in h)


# ---------- Marketplace ----------
class TestMarketplace:
    def test_list(self):
        d = get("/marketplace/plugins").json()
        assert d["source"] in ("live", "cached", "seed")
        assert len(d["items"]) == d["total"] > 0
        assert all(isinstance(t[0], str) and isinstance(t[1], int) for t in d["tags"])

    def test_filters(self):
        w = get("/marketplace/plugins", tag="Widget").json()["items"]
        assert w and all("Widget" in p["tags"] for p in w)
        o = get("/marketplace/plugins", source="official").json()["items"]
        c = get("/marketplace/plugins", source="community").json()["items"]
        assert all(p["isOfficial"] for p in o) and not any(p["isOfficial"] for p in c)
        assert len(o) + len(c) == get("/marketplace/plugins").json()["total"]
        f = get("/marketplace/plugins", q="frogly").json()["items"]
        assert [p["id"] for p in f] == ["frogly"]
        assert get("/marketplace/plugins", source="bad").status_code == 422
        assert get("/marketplace/plugins", q="nothingmatches_zzz").json()["items"] == []

    def test_detail(self):
        r = get("/marketplace/plugins/frogly")
        assert r.status_code == 200
        d = r.json()
        assert d["name"] == "Frogly" and "<" in d["readme_html"]
        assert "<script" not in d["readme_html"].lower()
        assert get("/marketplace/plugins/does-not-exist-zz").status_code == 404


# ---------- Governance ----------
class TestGovernance:
    def test_list_all_newest_first(self):
        d = get("/governance/proposals", state="all").json()
        items = d["items"]
        assert items[0]["title"].startswith("[Proposal #18] Community Vote to Delist")
        cr = [p["created"] for p in items]
        assert cr == sorted(cr, reverse=True)

    @pytest.mark.parametrize("st", ["active", "closed", "pending"])
    def test_state_filter(self, st):
        r = get("/governance/proposals", state=st)
        assert r.status_code == 200
        assert all(p["state"] == st for p in r.json()["items"])

    def test_invalid_state(self):
        assert get("/governance/proposals", state="foo").status_code == 422

    def test_proposal_15_detail(self):
        items = get("/governance/proposals").json()["items"]
        p15 = next(p for p in items if "[Proposal #15] Consolidate Supported" in p["title"])
        for _ in range(3):
            r = get(f"/governance/proposals/{p15['id']}")
            assert r.status_code == 200
        d = r.json()
        h = d["body_html"]
        assert "<h" in h and ("<ul" in h or "<ol" in h) and "<img" in h
        assert d["choices"] and len(d["scores"]) == len(d["choices"])
        assert len(d["voters"]) == d["votes"]  # #15 has 0 votes upstream

    def test_proposal_voters_match_votes(self):
        items = get("/governance/proposals").json()["items"]
        p = next(x for x in items if "[Proposal #2]" in x["title"])
        d = get(f"/governance/proposals/{p['id']}").json()
        assert len(d["voters"]) == d["votes"] > 0
        assert abs(sum(v["vp"] for v in d["voters"]) - d["scores_total"]) / d["scores_total"] < 0.01

    def test_proposal_404(self):
        assert get("/governance/proposals/0x" + "0" * 64).status_code == 404
        assert get("/governance/proposals/bad").status_code == 404


class TestOpenAPI:
    def test_paths(self):
        paths = S.get(f"{API}/openapi.json", timeout=20).json()["paths"]
        for p in ["/api/vaults/overview", "/api/vaults", "/api/vaults/{vault_id}", "/api/vaults/{vault_id}/chart", "/api/staking",
                  "/api/marketplace/plugins", "/api/marketplace/plugins/{plugin_id}", "/api/governance/proposals",
                  "/api/governance/proposals/{proposal_id}"]:
            assert p in paths, p
