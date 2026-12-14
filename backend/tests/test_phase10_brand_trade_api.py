# Phase 10: brand guideline assets (downloads/media live), trade categories, vault chart resilience
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
S = requests.Session()
BRAND = json.load(open("/app/frontend/src/data/brand.json"))
ORDERLY = "https://api.orderly.org"


def get(path, **params):
    for _ in range(3):
        r = S.get(f"{BASE_URL}/api{path}", params=params, timeout=60)
        if r.status_code != 429:
            return r
        time.sleep(3)
    return r


# ---------- Brand data (brand.json from source /brand/document.js) ----------
class TestBrandData:
    def test_pages_and_counts(self):
        slugs = [p["slug"] for p in BRAND]
        assert slugs == ["introduction", "logo", "color", "typography", "motion", "iconography", "mascot"]
        by = {p["slug"]: p for p in BRAND}
        assert len(by["logo"]["downloads"]) == 7
        assert len(by["color"]["swatches"]) == 16
        assert any("font" in d["name"].lower() for d in by["typography"]["downloads"])
        assert len(by["introduction"]["downloads"]) == 1

    def test_no_woo(self):
        assert "woo" not in json.dumps(BRAND).lower()

    def test_downloads_real_files(self):
        dls = [d for p in BRAND for d in p["downloads"]]

        def chk(d):
            r = requests.get(d["url"], stream=True, timeout=60)
            ct = r.headers.get("content-type", "")
            first = next(r.iter_content(4), b"")
            r.close()
            return d["url"], r.status_code, ct, first

        with ThreadPoolExecutor(6) as ex:
            res = list(ex.map(chk, dls))
        bad = [x for x in res if x[1] != 200 or not (x[3].startswith(b"PK") or b"<" in x[3] or "svg" in x[2])]
        assert not bad, bad

    def test_media_urls_200(self):
        media = [m["url"] for p in BRAND for m in p["media"]]
        assert len(media) >= 60

        def chk(u):
            r = requests.get(u, stream=True, timeout=60)
            r.close()
            return u, r.status_code, r.headers.get("content-type", "")

        with ThreadPoolExecutor(8) as ex:
            res = list(ex.map(chk, media))
        bad = [x for x in res if x[1] != 200]
        assert not bad, bad


# ---------- /api/trade/categories ----------
@pytest.fixture(scope="module")
def cats():
    r = get("/trade/categories")
    assert r.status_code == 200
    return r.json()["symbols"]


class TestCategories:
    def test_shape(self, cats):
        assert "PERP_BTC_USDC" in cats
        x = cats["PERP_BTC_USDC"]
        assert set(["community", "tradfi", "new"]) <= set(x)
        assert x["community"] is False and x["tradfi"] is False

    def test_tradfi_matches_rwa(self, cats):
        rwa = requests.get(f"{ORDERLY}/v1/public/rwa/info", timeout=30).json()["data"]["rows"]
        up = {r["symbol"] for r in rwa}
        ours = {s for s, v in cats.items() if v["tradfi"]}
        assert ours == up & set(cats)
        for sym in ("PERP_NVDA_USDC", "PERP_TSLA_USDC"):
            if sym in cats:
                assert cats[sym]["tradfi"] is True

    def test_community_matches_broker_id(self, cats):
        info = requests.get(f"{ORDERLY}/v1/public/info", timeout=30).json()["data"]["rows"]
        up = {r["symbol"] for r in info if r.get("broker_id")}
        ours = {s for s, v in cats.items() if v["community"]}
        print("community", len(ours), "upstream", len(up))
        assert len(ours ^ up) <= 2

    def test_new_within_30d(self, cats):
        info = {r["symbol"]: r for r in requests.get(f"{ORDERLY}/v1/public/info", timeout=30).json()["data"]["rows"]}
        now = time.time() * 1000
        for s, v in cats.items():
            if s in info and info[s].get("created_time"):
                age = now - info[s]["created_time"]
                if age < 29.9 * 86400000:
                    assert v["new"], s
                if age > 30.1 * 86400000:
                    assert not v["new"], s


# ---------- Vault charts (retry/backoff, concurrency-limited, persisted last-good) ----------
class TestVaultCharts:
    def test_all_charts_concurrent_3x(self):
        ids = [v["vault_id"] for v in get("/vaults").json()["items"]]
        assert len(ids) == 12
        fails = []
        for rnd in range(3):
            with ThreadPoolExecutor(12) as ex:
                res = list(ex.map(lambda i: (i, get(f"/vaults/{i}/chart")), ids))
            for i, r in res:
                if r.status_code != 200 or not r.json().get("points"):
                    fails.append((rnd, i, r.status_code, r.text[:120]))
        assert not fails, fails

    def test_chart_404(self):
        assert get("/vaults/0xdeadbeef/chart").status_code == 404
