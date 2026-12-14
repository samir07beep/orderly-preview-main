# Phase 2 backend tests: partners, blog categories/featured/articles/detail, openapi, seed integrity
import os

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")


@pytest.fixture(scope="module")
def s():
    return requests.Session()


# --- Partners (REQ partners / JRN-20..23) ---
class TestPartners:
    def test_all_page1(self, s):
        r = s.get(f"{BASE_URL}/api/partners", params={"category": "All", "page": 1, "page_size": 12}, timeout=20)
        assert r.status_code == 200
        d = r.json()
        assert d["counts"] == {"Builder": 30, "Ecosystem": 15, "Product": 11, "All": 56}
        assert d["total"] == 56 and d["pages"] == 5 and len(d["items"]) == 12
        names = [p["name"] for p in d["items"]]
        for n in ["Vanta", "LayerZero", "Arbitrum"]:
            assert n in names, names
        for p in d["items"]:
            assert isinstance(p.get("_id", ""), str) and (p["url"].startswith("http") or p["url"].startswith("/"))

    def test_ecosystem_two_pages(self, s):
        p1 = s.get(f"{BASE_URL}/api/partners", params={"category": "Ecosystem", "page": 1}).json()
        p2 = s.get(f"{BASE_URL}/api/partners", params={"category": "Ecosystem", "page": 2}).json()
        assert p1["total"] == 15 and p1["pages"] == 2
        assert len(p1["items"]) == 12 and len(p2["items"]) == 3
        all_items = p1["items"] + p2["items"]
        assert all(x["category"] == "Ecosystem" for x in all_items)
        names = {x["name"] for x in all_items}
        assert len(names) == 15
        for n in ["Ethereum", "BNB Chain", "Optimism", "Arbitrum", "Robinhood Chain"]:
            assert n in names, names

    def test_pages_distinct_and_all_unique(self, s):
        seen = []
        for pg in range(1, 6):
            seen += [(x["category"], x["name"]) for x in s.get(f"{BASE_URL}/api/partners", params={"page": pg}).json()["items"]]
        assert len(seen) == 56 and len(set(seen)) == 56

    def test_unknown_category_400(self, s):
        assert s.get(f"{BASE_URL}/api/partners", params={"category": "Foo"}).status_code == 400

    def test_page_beyond_empty(self, s):
        d = s.get(f"{BASE_URL}/api/partners", params={"page": 99}).json()
        assert d["items"] == []


# --- Blog (JRN-24..28) ---
class TestBlog:
    def test_categories(self, s):
        d = s.get(f"{BASE_URL}/api/blog/categories").json()
        assert d["categories"][0] == "All" and len(d["categories"]) == 7
        assert d["counts"]["All"] == 172
        assert sum(v for k, v in d["counts"].items() if k != "All") == 172

    def test_featured(self, s):
        d = s.get(f"{BASE_URL}/api/blog/featured").json()
        assert len(d) == 3
        assert d[0]["title"] == "Introducing Orderly Demo DEX"
        assert all("body_html" not in x for x in d)

    def test_articles_newest_first(self, s):
        d = s.get(f"{BASE_URL}/api/blog/articles", params={"page_size": 6}).json()
        assert d["total"] == 172 and d["pages"] == 29 and len(d["items"]) == 6
        dates = [x["published_at"] for x in d["items"]]
        assert dates == sorted(dates, reverse=True)
        titles = [x["title"] for x in d["items"]]
        assert "$ORDER: A Claim on What Orderly Earns" in titles, titles
        assert "Perp Anything: List Any Market, Own the Order Flow" in titles, titles
        for x in d["items"]:
            assert x["read_time"] > 0 and x["category"] and x["slug"]

    def test_page2_older(self, s):
        p1 = s.get(f"{BASE_URL}/api/blog/articles", params={"page": 1}).json()["items"]
        p2 = s.get(f"{BASE_URL}/api/blog/articles", params={"page": 2}).json()["items"]
        assert not {x["slug"] for x in p1} & {x["slug"] for x in p2}
        assert p2[0]["published_at"] <= p1[-1]["published_at"]

    def test_educational_filter(self, s):
        cnt = s.get(f"{BASE_URL}/api/blog/categories").json()["counts"]["Educational"]
        items = []
        for pg in range(1, 50):
            d = s.get(f"{BASE_URL}/api/blog/articles", params={"category": "Educational", "page": pg, "page_size": 50}).json()
            items += d["items"]
            if pg >= d["pages"]:
                break
        assert len(items) == cnt
        assert all(x["category"] == "Educational" for x in items)
        assert any(x["title"] == "How to Create a Perp DEX (Without Writing a Line of Code)" for x in items)

    def test_search_empty(self, s):
        d = s.get(f"{BASE_URL}/api/blog/articles", params={"q": "zzzzqqq"}).json()
        assert d["total"] == 0 and d["items"] == []

    def test_search_regex_safe(self, s):
        r = s.get(f"{BASE_URL}/api/blog/articles", params={"q": "$ORDER"})
        assert r.status_code == 200 and r.json()["total"] >= 1

    def test_article_detail(self, s):
        slug = s.get(f"{BASE_URL}/api/blog/articles").json()["items"][0]["slug"]
        r = s.get(f"{BASE_URL}/api/blog/articles/{slug}")
        assert r.status_code == 200
        d = r.json()
        a = d["article"]
        assert a["slug"] == slug and len(a["body_html"]) > 500 and "<" in a["body_html"]
        assert len(d["latest"]) == 3 and all(x["slug"] != slug for x in d["latest"])

    def test_article_404(self, s):
        r = s.get(f"{BASE_URL}/api/blog/articles/does-not-exist")
        assert r.status_code == 404 and r.json()["detail"] == "Article not found"

    def test_all_slugs_unique(self, s):
        slugs = []
        for pg in range(1, 5):
            slugs += [x["slug"] for x in s.get(f"{BASE_URL}/api/blog/articles", params={"page": pg, "page_size": 50}).json()["items"]]
        assert len(slugs) == 172 and len(set(slugs)) == 172


# --- OpenAPI ---
def test_openapi_has_phase2(s):
    paths = s.get(f"{BASE_URL}/api/openapi.json").json()["paths"]
    for p in ["/api/partners", "/api/blog/categories", "/api/blog/featured", "/api/blog/articles", "/api/blog/articles/{slug}"]:
        assert p in paths, list(paths)
