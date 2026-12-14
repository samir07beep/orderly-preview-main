import re
import httpx

B = "http://localhost:8001/api/docs"


def test_stats_coverage():
    r = httpx.get(f"{B}/stats", timeout=30)
    assert r.status_code == 200
    d = r.json()
    assert d["served"] >= 0.99 * d["sitemap"] and d["sitemap"] >= 600


def test_search_hit_and_miss():
    r = httpx.get(f"{B}/search", params={"q": "funding rate"}, timeout=30)
    assert r.status_code == 200 and len(r.json()["results"]) > 0
    r = httpx.get(f"{B}/search", params={"q": "zzqxv"}, timeout=30)
    assert r.status_code == 200 and r.json()["results"] == []


def test_api_page_no_raw_mdx_and_missing_404():
    r = httpx.get(f"{B}/page", params={"path": "/build-on-omnichain/restful-api/public/get-builder-volume"}, timeout=30)
    assert r.status_code == 200
    h = r.json()["html"]
    assert "<ParamField" not in h and "<Card" not in h and "&lt;ParamField" not in h
    r = httpx.get(f"{B}/page", params={"path": "/does/not/exist"}, timeout=30)
    assert r.status_code == 404


def test_no_external_docs_links_in_sample():
    nav = httpx.get(f"{B}/nav", timeout=30).json()
    paths = re.findall(r'"path":\s*"(/[^"]+)"', __import__("json").dumps(nav))[:20]
    assert len(paths) >= 10
    for p in paths:
        h = httpx.get(f"{B}/page", params={"path": p}, timeout=30).json()["html"]
        assert not re.search(r'href="https?://(www\.)?orderly\.network/docs', h), p
