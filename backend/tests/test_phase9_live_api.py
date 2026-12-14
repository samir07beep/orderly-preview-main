# Phase 9 "Everything live": explorer parity endpoints, stats-service, accounts total, refresh status
import os
import time
from datetime import datetime

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
UP = "https://explorer.orderly.network/api/v2"
STATS_UP = "https://explorer.orderly.network/stats-service/api/v1"
S = requests.Session()


def get(path, **params):
    for _ in range(3):
        r = S.get(f"{BASE_URL}/api{path}", params=params, timeout=40)
        if r.status_code != 429:
            return r
        time.sleep(3)
    return r


def up(path, **params):
    r = requests.get(f"{UP}/{path}", params=params, timeout=30)
    r.raise_for_status()
    return r.json()


@pytest.fixture(scope="module")
def tx_hash():
    d = get("/explorer/transactions", filter="validated").json()["data"]
    for it in d["items"]:
        if "contract_call" in (it.get("transaction_types") or []) or it.get("method"):
            return it["hash"]
    return d["items"][0]["hash"]


# Explorer list endpoints (new in phase 9)
@pytest.mark.parametrize("path", ["internal-transactions", "optimism/deposits", "optimism/withdrawals", "optimism/batches",
                                  "optimism/output-roots", "addresses", "smart-contracts", "smart-contracts/counters",
                                  "stats/charts/market", "optimism/deposits/count", "optimism/withdrawals/count",
                                  "optimism/batches/count", "optimism/output-roots/count"])
def test_explorer_list_200(path):
    r = get(f"/explorer/{path}")
    assert r.status_code == 200, r.text[:200]
    body = r.json()
    assert "data" in body and body["source"] in ("live", "cached")


# Page-1 parity vs upstream
@pytest.mark.parametrize("path,key", [("optimism/withdrawals", "nonce"), ("optimism/batches", "number"),
                                      ("smart-contracts", "address"), ("optimism/deposits", "l1_block_number")])
def test_page1_matches_upstream(path, key):
    ours = get(f"/explorer/{path}").json()["data"]["items"]
    theirs = up(path)["items"]
    def k(i):
        v = i.get(key)
        return v.get("hash") if isinstance(v, dict) else v
    assert [k(i) for i in ours[:5]] == [k(i) for i in theirs[:5]]


# Pager: next_page_params of page 1 must yield upstream page 2
@pytest.mark.parametrize("path", ["optimism/deposits", "optimism/withdrawals", "optimism/batches", "internal-transactions",
                                  "addresses", "smart-contracts"])
def test_pager_next_matches_upstream(path):
    p1 = get(f"/explorer/{path}").json()["data"]
    npp = p1.get("next_page_params")
    assert npp, "no next_page_params"
    params = {k: (str(v).lower() if isinstance(v, bool) else v) for k, v in npp.items()}
    ours = get(f"/explorer/{path}", **params).json()["data"]["items"]
    theirs = up(path, **params)["items"]
    assert ours and theirs
    assert ours[0] != p1["items"][0], f"page 2 equals page 1 for {path} (params {list(params)})"
    assert str(ours[0])[:300] == str(theirs[0])[:300]


# Tx sub-resources
@pytest.mark.parametrize("sub", ["state-changes", "raw-trace", "internal-transactions", "logs", "token-transfers"])
def test_tx_subresources(tx_hash, sub):
    r = get(f"/explorer/transactions/{tx_hash}/{sub}")
    assert r.status_code == 200, r.text[:200]
    ours = r.json()["data"]
    theirs = up(f"transactions/{tx_hash}/{sub}")
    if isinstance(theirs, dict) and "items" in theirs:
        assert len(ours["items"]) == len(theirs["items"])
    else:
        assert type(ours) is type(theirs)


# Address sub-resources (contract)
ADDR = "0x4200000000000000000000000000000000000016"


@pytest.mark.parametrize("sub", ["internal-transactions", "logs", "coin-balance-history", "coin-balance-history-by-day", "counters"])
def test_address_subresources(sub):
    r = get(f"/explorer/addresses/{ADDR}/{sub}")
    assert r.status_code == 200, r.text[:200]


def test_smart_contract_detail():
    r = get(f"/explorer/smart-contracts/{ADDR}")
    assert r.status_code == 200
    d = r.json()["data"]
    assert d.get("name") and d.get("compiler_version") and d.get("abi")


# stats-service
def test_stats_lines_sections():
    d = get("/explorer-stats/lines").json()["data"]
    total = sum(len(s["charts"]) for s in d["sections"])
    assert total == 21
    ids = [s["id"] for s in d["sections"]]
    for s in ("accounts", "transactions", "blocks", "tokens", "gas", "contracts"):
        assert s in ids


@pytest.mark.parametrize("res", ["DAY", "WEEK", "MONTH", "YEAR"])
def test_stats_line_resolution(res):
    r = get("/explorer-stats/lines/newTxns", resolution=res)
    assert r.status_code == 200
    assert len(r.json()["data"]["chart"]) > 0


def test_stats_line_bad_resolution_and_id():
    assert get("/explorer-stats/lines/newTxns", resolution="HOUR").status_code == 422
    assert get("/explorer-stats/lines/bad-id!").status_code == 404


def test_stats_counters():
    d = get("/explorer-stats/counters").json()["data"]
    assert len(d["counters"]) > 0


# Accounts total + refresh
def test_accounts_total():
    d = get("/accounts/total").json()
    assert isinstance(d["total_accounts"], int) and d["total_accounts"] > 1_000_000


def test_refresh_status():
    d = get("/refresh/status").json()
    assert d["interval_hours"] == 6
    assert d["last_run_at"] and d["next_run_at"]
    for k in ("blog", "partners", "docs"):
        assert k in d["results"] and d["results"][k]["ok"], d["results"].get(k)
    nxt = datetime.fromisoformat(d["next_run_at"])
    last = datetime.fromisoformat(d["last_run_at"])
    delta = (nxt - last).total_seconds() / 3600
    assert 5.5 < delta < 6.5, delta


def test_openapi_lists_new_routes():
    paths = get("/openapi.json").json()["paths"]
    for p in ("/api/explorer-stats/lines", "/api/explorer-stats/lines/{chart_id}", "/api/explorer-stats/counters",
              "/api/accounts/total", "/api/refresh/status"):
        assert p in paths


# Vault extra fields vs upstream
def test_vault_extra_fields():
    vs = get("/vaults").json()
    items = vs.get("items") or vs.get("data") or vs.get("vaults")
    vid = items[0]["vault_id"]
    d = get(f"/vaults/{vid}").json()
    v = d.get("vault") or d.get("data") or d
    upv = requests.get("https://api-sv.orderly.org/v1/public/strategy_vault/vault/info", params={"vault_id": vid}, timeout=30).json()["data"]
    upv = upv[0] if isinstance(upv, list) else upv
    if isinstance(upv, dict) and "rows" in upv:
        upv = next(x for x in upv["rows"] if x["vault_id"] == vid)
    assert v["vault_address"] == upv.get("vault_address")
    assert v["manager_address"] == upv.get("sp_address")
    assert v["total_shares"] == upv.get("total_main_shares")
    chart = get(f"/vaults/{vid}/chart", type="PNL", range="7d")
    assert chart.status_code == 200
