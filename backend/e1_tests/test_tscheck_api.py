import httpx, uuid
B="http://localhost:8001/api"
def test_stats_live():
    s=httpx.get(B+"/stats",timeout=30).json()
    u=httpx.get("https://api.orderly.org/v1/public/volume/stats",timeout=30).json()["data"]["perp_volume_ltd"]
    assert abs(s["total_volume"]-u)/u<0.01
    for k in ["volume_ytd","volume_30d","volume_7d","volume_24h","tvl","open_interest"]: assert s[k] is not None
def test_markets():
    r=httpx.get(B+"/markets",timeout=30).json()["rows"]
    assert any(x["symbol"]=="PERP_BTC_USDC" for x in r)
def test_newsletter():
    e=f"tscheck-nl-{uuid.uuid4().hex[:8]}@example.com"
    a=httpx.post(B+"/newsletter",json={"email":e}); assert a.status_code<300, a.text
    b=httpx.post(B+"/newsletter",json={"email":e}); assert "already" in b.text.lower()
    c=httpx.post(B+"/newsletter",json={"email":"notanemail"}); assert "valid email" in c.text
def test_openapi():
    assert httpx.get(B+"/openapi.json").status_code==200
def test_history():
    assert httpx.get(B+"/volume/history",timeout=30).status_code==200
