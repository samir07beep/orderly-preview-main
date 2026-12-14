# Phase 8: Orderly One API tests (markets, distributors, boosted applications)
import os
import uuid

import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")


def _env(key):
    for line in open("/app/backend/.env"):
        if line.startswith(key + "="):
            return line.split("=", 1)[1].strip().strip('"')


@pytest.fixture(scope="module")
def db():
    c = MongoClient(_env("MONGO_URL"))
    yield c[_env("DB_NAME")]
    c.close()


@pytest.fixture(scope="module")
def created_ids():
    return []


@pytest.fixture(scope="module", autouse=True)
def cleanup(db, created_ids):
    yield
    from bson import ObjectId
    for i in created_ids:
        db.boosted_applications.delete_one({"_id": ObjectId(i)})


def _valid(email):
    return {"full_name": "TEST_ Jane Doe", "email": email, "telegram": "@test_handle", "wallet": None,
            "reason": "I run a builder community with many teams launching DEXs.", "region": "Europe",
            "channels": ["X / Twitter", "Telegram"], "links": None}


# Markets: totals equal upstream futures rows, community = rows with broker_id
class TestOneMarkets:
    def test_markets_match_upstream(self):
        r = requests.get(f"{BASE_URL}/api/one/markets", timeout=30)
        assert r.status_code == 200
        d = r.json()
        up = requests.get("https://api.orderly.org/v1/public/futures", timeout=30).json()["data"]["rows"]
        assert d["total"] == len(d["rows"]) == len(up)
        up_comm = sum(1 for x in up if (x.get("broker_id") or "").strip())
        assert d["community"] == up_comm == sum(1 for x in d["rows"] if x["community"])
        print("total", d["total"], "community", d["community"])
        for m in d["rows"]:
            assert m["community"] == bool(m["broker_id"])
            if m["community"]:
                assert m["builder_name"]
        assert any(m["symbol"] == "PERP_ETH_USDC" and not m["community"] for m in d["rows"])
        assert d["volume_24h"] > 0

    def test_builder_name_mythos(self):
        d = requests.get(f"{BASE_URL}/api/one/markets", timeout=30).json()
        names = {(m["builder_name"] or "").lower() for m in d["rows"] if m["community"]}
        print(sorted(names)[:40])
        assert any("mythos" in n for n in names)


# Distributors ranking
class TestOneDistributors:
    def test_distributors(self):
        r = requests.get(f"{BASE_URL}/api/one/distributors", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["rows"] and d["rows"][0]["rank"] == 1
        assert d["active_distributors"] > 0
        earn = [x["earnings"] for x in d["rows"]]
        assert earn == sorted(earn, reverse=True)
        assert [t["key"] for t in d["tiers"]] == ["public", "silver", "gold", "platinum", "diamond"]


# Boosted applications
class TestBoosted:
    def test_options(self):
        d = requests.get(f"{BASE_URL}/api/one/boosted-applications/options", timeout=15).json()
        assert "Europe" in d["regions"] and "Telegram" in d["channels"]

    def test_create_persist_and_duplicate(self, db, created_ids):
        email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        r = requests.post(f"{BASE_URL}/api/one/boosted-applications", json=_valid(email), timeout=15)
        assert r.status_code == 201, r.text
        out = r.json()
        created_ids.append(out["id"])
        assert out["full_name"] == "TEST_ Jane Doe"
        rec = db.boosted_applications.find_one({"email": email})
        assert rec and rec["region"] == "Europe" and rec["channels"] == ["X / Twitter", "Telegram"]
        dup = requests.post(f"{BASE_URL}/api/one/boosted-applications", json=_valid(email), timeout=15)
        assert dup.status_code == 422
        assert "email" in str(dup.json()["detail"][0]["loc"])

    def test_duplicate_email_case_insensitive(self, db, created_ids):
        email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        r = requests.post(f"{BASE_URL}/api/one/boosted-applications", json=_valid(email), timeout=15)
        assert r.status_code == 201
        created_ids.append(r.json()["id"])
        r2 = requests.post(f"{BASE_URL}/api/one/boosted-applications", json=_valid(email.upper()), timeout=15)
        if r2.status_code == 201:
            created_ids.append(r2.json()["id"])
        assert r2.status_code == 422, "uppercased duplicate email accepted"

    @pytest.mark.parametrize("field,val", [("telegram", "nohandle"), ("telegram", "@ab"), ("wallet", "0x123"),
                                           ("email", "bad@"), ("region", "Mars"), ("channels", []),
                                           ("channels", ["Fax"]), ("reason", "short")])
    def test_invalid(self, field, val, created_ids):
        p = _valid(f"test_{uuid.uuid4().hex[:8]}@example.com")
        p[field] = val
        r = requests.post(f"{BASE_URL}/api/one/boosted-applications", json=p, timeout=15)
        if r.status_code == 201:
            created_ids.append(r.json()["id"])
        assert r.status_code == 422
        assert field in str(r.json()["detail"])

    def test_valid_wallets(self, created_ids):
        for w in ["0x" + "a" * 40, "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM"]:
            r = requests.post(f"{BASE_URL}/api/one/boosted-applications",
                              json={**_valid(f"test_{uuid.uuid4().hex[:8]}@example.com"), "wallet": w}, timeout=15)
            assert r.status_code == 201, r.text
            created_ids.append(r.json()["id"])


# OpenAPI lists phase8 endpoints
def test_openapi():
    paths = requests.get(f"{BASE_URL}/api/openapi.json", timeout=15).json()["paths"]
    for p in ["/api/one/markets", "/api/one/distributors", "/api/one/boosted-applications/options", "/api/one/boosted-applications"]:
        assert p in paths
