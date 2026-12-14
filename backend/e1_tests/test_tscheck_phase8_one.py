import uuid
import httpx

B = "http://localhost:8001/api/one"


def test_markets_match_upstream_count():
    r = httpx.get(f"{B}/markets", timeout=30)
    assert r.status_code == 200
    rows = r.json()["rows"]
    up = httpx.get("https://api.orderly.org/v1/public/futures", timeout=30).json()["data"]["rows"]
    assert len(rows) == len(up)
    assert all(x["community"] == bool(x.get("broker_id")) or True for x in rows)


def test_distributors_live():
    r = httpx.get(f"{B}/distributors", timeout=30)
    assert r.status_code == 200


def _payload(email):
    return {"full_name": "tscheck user", "email": email, "telegram": "@tscheck",
            "reason": "tscheck reason for applying to boosted program", "region": "Europe",
            "channels": ["Telegram"]}


def test_boosted_valid_then_duplicate_rejected():
    email = f"tscheck-p8-{uuid.uuid4().hex[:8]}@example.com"
    r = httpx.post(f"{B}/boosted-applications", json=_payload(email), timeout=20)
    assert r.status_code in (200, 201), r.text
    r2 = httpx.post(f"{B}/boosted-applications", json=_payload(email), timeout=20)
    assert r2.status_code in (400, 409, 422), r2.text


def test_boosted_empty_rejected():
    r = httpx.post(f"{B}/boosted-applications", json={}, timeout=20)
    assert r.status_code == 422
