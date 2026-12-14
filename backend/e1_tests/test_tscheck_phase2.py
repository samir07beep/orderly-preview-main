import httpx

B = "http://localhost:8001/api"


def test_partners_counts_and_filter():
    d = httpx.get(f"{B}/partners", params={"category": "Ecosystem", "page": 1}, timeout=30).json()
    assert d["counts"] == {"Builder": 30, "Ecosystem": 15, "Product": 11, "All": 56}
    assert len(d["items"]) == 12
    assert {i["category"] for i in d["items"]} == {"Ecosystem"}
    p2 = httpx.get(f"{B}/partners", params={"page": 2}, timeout=30).json()
    p1 = httpx.get(f"{B}/partners", params={"page": 1}, timeout=30).json()
    assert {i["id"] for i in p1["items"]}.isdisjoint({i["id"] for i in p2["items"]})


def test_blog_list_featured_and_category():
    f = httpx.get(f"{B}/blog/featured", timeout=30).json()
    assert f[0]["title"] == "Introducing Orderly Demo DEX"
    d = httpx.get(f"{B}/blog/articles", params={"page": 1}, timeout=30).json()
    dates = [i["published_at"] for i in d["items"]]
    assert dates == sorted(dates, reverse=True) and len(dates) == 6
    e = httpx.get(f"{B}/blog/articles", params={"category": "Educational"}, timeout=30).json()
    assert {i["category"] for i in e["items"]} == {"Educational"}


def test_blog_article_and_404():
    r = httpx.get(f"{B}/blog/articles/introducing-orderly-demo-dex", timeout=30)
    assert r.status_code == 200 and r.json()["article"]["title"] == "Introducing Orderly Demo DEX"
    assert httpx.get(f"{B}/blog/articles/does-not-exist", timeout=30).status_code == 404
