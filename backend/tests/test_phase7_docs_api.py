# Phase 7: Docs clone API tests (stats, nav, page, search, openapi, full nav coverage)
import os
import re
import concurrent.futures as cf
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
TABS = ["Home", "Introduction", "Build on Omnichain", "AI & agents", "SDKs", "Strategy vault", "Troubleshooting", "Release notes"]


@pytest.fixture(scope="module")
def nav():
    r = requests.get(f"{BASE_URL}/api/docs/nav", timeout=30)
    assert r.status_code == 200
    return r.json()


# Stats
def test_stats():
    d = requests.get(f"{BASE_URL}/api/docs/stats", timeout=30).json()
    assert d["sitemap"] == 655
    assert d["served"] == 655
    assert d["coverage"] == 100
    assert d["missing"] == []


# Nav
def test_nav_tabs(nav):
    assert [t["tab"] for t in nav] == TABS
    for t in nav:
        assert t["groups"], t["tab"]
        assert t["href"].startswith("/")


def test_nav_methods(nav):
    methods = [p["method"] for t in nav for g in t["groups"] for p in g["pages"] if p.get("method")]
    assert len(methods) > 50
    assert set(methods) <= {"GET", "POST", "PUT", "DELETE", "PATCH"}


# Page
def test_page_home():
    r = requests.get(f"{BASE_URL}/api/docs/page", params={"path": "/home"}, timeout=30)
    assert r.status_code == 200
    d = r.json()
    assert d["title"] and len(d["html"]) > 200
    assert isinstance(d["toc"], list)
    assert d.get("next") is not None


def test_page_unknown_404():
    r = requests.get(f"{BASE_URL}/api/docs/page", params={"path": "/does/not/exist"}, timeout=30)
    assert r.status_code == 404


def test_page_missing_param_422():
    r = requests.get(f"{BASE_URL}/api/docs/page", timeout=30)
    assert r.status_code == 422


def test_builder_volume_endpoint_page():
    d = requests.get(f"{BASE_URL}/api/docs/page", params={"path": "/build-on-omnichain/restful-api/public/get-builder-volume"}, timeout=30).json()
    h = d["html"]
    assert "doc-endpoint" in h
    assert "/v1/public/volume/stats" in h
    assert "https://api.orderly.org" in h
    assert "broker_id" in h
    assert d.get("method") == "GET"


# Search
def test_search_funding_rate():
    d = requests.get(f"{BASE_URL}/api/docs/search", params={"q": "funding rate"}, timeout=30).json()
    assert d["results"]
    assert "funding rate" in d["results"][0]["title"].lower()


def test_search_empty():
    d = requests.get(f"{BASE_URL}/api/docs/search", params={"q": "zzqxv"}, timeout=30).json()
    assert d["results"] == []


def test_search_validation():
    assert requests.get(f"{BASE_URL}/api/docs/search", params={"q": ""}, timeout=30).status_code == 422
    assert requests.get(f"{BASE_URL}/api/docs/search", params={"q": "a", "limit": 0}, timeout=30).status_code == 422


# OpenAPI
def test_openapi_has_docs_routes():
    paths = requests.get(f"{BASE_URL}/api/openapi.json", timeout=30).json()["paths"]
    for p in ["/api/docs/stats", "/api/docs/nav", "/api/docs/page", "/api/docs/search"]:
        assert p in paths


# Every nav path served, no orderly.network/docs links, prev/next follow order
def test_every_nav_path_200(nav):
    paths = list(dict.fromkeys(p["path"] for t in nav for g in t["groups"] for p in g["pages"]))
    assert len(paths) >= 650

    def fetch(p):
        r = requests.get(f"{BASE_URL}/api/docs/page", params={"path": p}, timeout=60)
        bad = []
        if r.status_code == 200:
            html = r.json()["html"]
            if re.search(r'href="https?://(www\.)?orderly\.network/docs', html):
                bad.append("extlink")
        return p, r.status_code, bad

    with cf.ThreadPoolExecutor(16) as ex:
        res = list(ex.map(fetch, paths))
    fails = [(p, s) for p, s, _ in res if s != 200]
    ext = [p for p, s, b in res if b]
    assert not fails, fails[:10]
    assert not ext, ext[:10]


def test_prev_next_follow_sidebar_order(nav):
    paths = list(dict.fromkeys(p["path"] for t in nav for g in t["groups"] for p in g["pages"]))
    for i in [1, 10, 100, 300]:
        d = requests.get(f"{BASE_URL}/api/docs/page", params={"path": paths[i]}, timeout=30).json()
        assert d["prev"]["path"] == paths[i - 1], (paths[i], d["prev"])
        assert d["next"]["path"] == paths[i + 1], (paths[i], d["next"])
