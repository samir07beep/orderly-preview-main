# Phase 3 API tests: campaigns proxy, campaign detail, careers jobs, openapi, brand assets
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
S = requests.Session()


# --- Campaigns list ---
class TestCampaigns:
    def test_list_all_shape(self):
        r = S.get(f"{BASE_URL}/api/campaigns", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert set(d) >= {"items", "counts", "source", "updated_at"}
        assert d["source"] in ("live", "cached", "stale", "seed")
        assert set(d["counts"]) == {"ALL", "ORDERLY", "BUILDER"}
        assert d["counts"]["ALL"] == len(d["items"])
        assert d["counts"]["ALL"] == d["counts"]["ORDERLY"] + d["counts"]["BUILDER"]
        for c in d["items"]:
            assert c["slug"] and c["title"] and c["publisher"] in ("ORDERLY", "BUILDER")
            assert "author" in c

    def test_official_empty(self):
        d = S.get(f"{BASE_URL}/api/campaigns", params={"publisher": "ORDERLY"}, timeout=30).json()
        assert d["items"] == []
        assert d["counts"]["ORDERLY"] == 0

    def test_community_four(self):
        d = S.get(f"{BASE_URL}/api/campaigns", params={"publisher": "BUILDER"}, timeout=30).json()
        assert len(d["items"]) == 4
        assert all(c["publisher"] == "BUILDER" for c in d["items"])

    def test_search_by_title(self):
        d = S.get(f"{BASE_URL}/api/campaigns", params={"q": "flipper"}, timeout=30).json()
        assert len(d["items"]) >= 1
        assert all("flipper" in (c["title"] + (c["author"]["name"] or "") + (c["summary"] or "")).lower() for c in d["items"])
        d2 = S.get(f"{BASE_URL}/api/campaigns", params={"q": "zzzz_nomatch_zzzz"}, timeout=30).json()
        assert d2["items"] == []
        assert d2["counts"]["ALL"] >= 1  # counts are unfiltered

    def test_bad_publisher_400(self):
        r = S.get(f"{BASE_URL}/api/campaigns", params={"publisher": "FOO"}, timeout=30)
        assert r.status_code == 400

    def test_q_too_long_422(self):
        r = S.get(f"{BASE_URL}/api/campaigns", params={"q": "a" * 101}, timeout=30)
        assert r.status_code == 422


# --- Campaign detail ---
class TestCampaignDetail:
    def test_detail_flipper(self):
        r = S.get(f"{BASE_URL}/api/campaigns/flipper-the-wheel-is-live-on-flipper", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["slug"] == "flipper-the-wheel-is-live-on-flipper"
        assert isinstance(d["html"], str) and len(d["html"]) > 50

    def test_all_listed_slugs_have_detail(self):
        items = S.get(f"{BASE_URL}/api/campaigns", timeout=30).json()["items"]
        for c in items:
            r = S.get(f"{BASE_URL}/api/campaigns/{c['slug']}", timeout=30)
            assert r.status_code == 200, c["slug"]
            assert r.json()["title"] == c["title"]

    @pytest.mark.parametrize("slug", ["does-not-exist-xyz", "BAD_SLUG", "a.b"])
    def test_unknown_404(self, slug):
        r = S.get(f"{BASE_URL}/api/campaigns/{slug}", timeout=30)
        assert r.status_code == 404


# --- Careers ---
class TestCareers:
    def test_jobs(self):
        r = S.get(f"{BASE_URL}/api/careers/jobs", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["source"] in ("live", "cached", "stale", "seed")
        titles = {j["title"] for j in d["items"]}
        assert titles == {"Listing BD (Capital Markets)", "BD Specialist (English Markets)", "Part-Time BD Specialist"}, titles
        for j in d["items"]:
            assert j["id"] and j["slug"]
            assert j["application_email"] and "@" in j["application_email"]


# --- OpenAPI ---
def test_openapi_paths():
    paths = S.get(f"{BASE_URL}/api/openapi.json", timeout=30).json()["paths"]
    for p in ("/api/campaigns", "/api/campaigns/{slug}", "/api/careers/jobs"):
        assert p in paths, p


# --- Brand assets are real files (not SPA html) ---
BRAND = ["Orderly-V2.png", "Orderly-V2.svg", "wordmark-dark-purple.svg", "Orderly-Icon.png", "Orderly-Icon-Gradient.png", "Orderly-Icon-Solid.png", "Orderly-Font.zip",
         "order-h.svg", "Orderly_Logos.zip", "Orderly.zip", "OrderlyOne.zip", "OrderlySDK.zip",
         "OmniVault.zip", "Logo-Sizes.png"]


@pytest.mark.parametrize("f", BRAND)
def test_brand_asset(f):
    r = S.get(f"{BASE_URL}/brand-assets/{f}", timeout=30)
    assert r.status_code == 200
    ct = r.headers.get("content-type", "")
    assert "text/html" not in ct, ct
    if f.endswith(".zip"):
        assert r.content[:2] == b"PK"
    elif f.endswith(".png"):
        assert r.content[:4] == b"\x89PNG"
