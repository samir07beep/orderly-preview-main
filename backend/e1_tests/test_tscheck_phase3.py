import httpx
B="http://localhost:8001/api"
def test_campaigns():
    r=httpx.get(f"{B}/campaigns",timeout=60); assert r.status_code==200
    d=r.json(); items=d if isinstance(d,list) else d.get("items") or d.get("campaigns") or []
    assert len(items)>=1, str(d)[:200]
def test_careers():
    r=httpx.get(f"{B}/careers/jobs",timeout=60); assert r.status_code==200
    d=r.json(); items=d if isinstance(d,list) else d.get("jobs") or d.get("items") or []
    assert len(items)>=1, str(d)[:200]
