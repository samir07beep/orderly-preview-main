import asyncio
import os
import re
from datetime import datetime, timezone
from typing import Literal, Optional

from email_validator import EmailNotValidError, validate_email
from fastapi import APIRouter
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel, Field, field_validator
from pymongo.errors import DuplicateKeyError

router = APIRouter(prefix="/api/one", tags=["orderly-one"])

REGIONS = ["North America", "Latin America", "Europe", "UK", "Middle East & North Africa", "Sub-Saharan Africa",
           "South Asia (India / Pakistan / Bangladesh)", "Southeast Asia", "East Asia (China / Korea / Japan)", "Oceania", "Other"]
CHANNELS = ["X / Twitter", "Telegram", "YouTube", "Discord", "TikTok / Reels", "Newsletter / Substack", "Podcast / Spaces",
            "IRL events / IRL community"]
TIERS = [("public", 3.0), ("silver", 2.75), ("gold", 2.5), ("platinum", 2.0), ("diamond", 1.0)]


class OneMarket(BaseModel):
    symbol: str
    base: str
    display: str
    broker_id: Optional[str] = None
    builder_name: Optional[str] = None
    community: bool
    logo_url: str
    last_price: Optional[float] = None
    mark_price: Optional[float] = None
    change_24h: Optional[float] = None
    volume_24h: Optional[float] = None
    open_interest_usd: Optional[float] = None
    funding_rate: Optional[float] = None


class OneMarketsResponse(BaseModel):
    rows: list[OneMarket]
    total: int
    community: int
    volume_24h: float
    open_interest_usd: float
    source: str
    stale: bool
    updated_at: Optional[str] = None


class Distributor(BaseModel):
    rank: int
    name: str
    type: str
    tier: Optional[str] = None
    invitees: int
    builders: int
    total_volume: float
    earnings: float
    volume_30d: float


class DistributorsResponse(BaseModel):
    rows: list[Distributor]
    active_distributors: int
    total_volume: float
    total_paid: float
    tiers: list[dict]
    source: str
    stale: bool
    updated_at: Optional[str] = None


class BoostedApplicationIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=80)
    email: str
    telegram: str
    wallet: Optional[str] = None
    reason: str = Field(min_length=20, max_length=2000)
    region: str
    channels: list[str] = Field(min_length=1)
    links: Optional[str] = Field(None, max_length=1000)

    @field_validator("full_name", "reason")
    @classmethod
    def strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("email")
    @classmethod
    def email_ok(cls, v: str) -> str:
        try:
            return validate_email(v.strip(), check_deliverability=False).normalized.lower()
        except EmailNotValidError:
            raise ValueError("Enter a valid email address")

    @field_validator("telegram")
    @classmethod
    def tg_ok(cls, v: str) -> str:
        v = v.strip()
        if not re.fullmatch(r"@[A-Za-z][A-Za-z0-9_]{4,31}", v):
            raise ValueError("Enter a valid Telegram handle, e.g. @yourhandle (5-32 characters)")
        return v

    @field_validator("wallet")
    @classmethod
    def wallet_ok(cls, v: Optional[str]) -> Optional[str]:
        v = (v or "").strip()
        if v and not (re.fullmatch(r"0x[a-fA-F0-9]{40}", v) or re.fullmatch(r"[1-9A-HJ-NP-Za-km-z]{32,44}", v)):
            raise ValueError("Enter a valid EVM or Solana address")
        return v or None

    @field_validator("region")
    @classmethod
    def region_ok(cls, v: str) -> str:
        if v not in REGIONS:
            raise ValueError("Select your region")
        return v

    @field_validator("channels")
    @classmethod
    def channels_ok(cls, v: list[str]) -> list[str]:
        if not v or any(c not in CHANNELS for c in v):
            raise ValueError("Select at least one distribution channel")
        return list(dict.fromkeys(v))


class BoostedApplicationOut(BaseModel):
    id: str
    full_name: str
    created_at: str
    message: str


class BoostedOptions(BaseModel):
    regions: list[str]
    channels: list[str]


def _base(symbol: str, broker: Optional[str]) -> str:
    s = symbol[: -(len(broker) + 1)] if broker and symbol.endswith(f"_{broker}") else symbol
    parts = s.split("_")
    return "_".join(parts[1:-1]) or s if parts[0] == "PERP" else parts[0]


def setup(cached, http_client, ts, db):
    orderly = os.environ["ORDERLY_API_BASE"].rstrip("/")
    data_api = os.environ["DATA_API_BASE"].rstrip("/")

    async def get_json(url: str):
        r = await http_client().get(url, timeout=15.0)
        r.raise_for_status()
        return r.json()

    async def broker_names(ids: list[str]) -> dict[str, str]:
        async def one(b):
            d, _, _ = await cached(f"one:broker:{b}", 3600, lambda: get_json(f"{orderly}/v1/public/broker/name?broker_id={b}"))
            rows = ((d or {}).get("data") or {}).get("rows") or []
            row = next((r for r in rows if r.get("broker_id") == b), rows[0] if rows else {})
            return b, (row.get("broker_name") or b).strip() or b
        return dict(await asyncio.gather(*(one(b) for b in ids)))

    @router.get("/markets", response_model=OneMarketsResponse, summary="Orderly One markets: every live perp, Community Listed flagged by broker_id")
    async def markets():
        fut, t, stale = await cached("/v1/public/futures")
        raw = (fut or {}).get("rows", [])
        names = await broker_names(sorted({r["broker_id"] for r in raw if (r.get("broker_id") or "").strip()}))
        rows = []
        for r in raw:
            b = (r.get("broker_id") or "").strip() or None
            base = _base(r["symbol"], b)
            o, c, m = r.get("24h_open"), r.get("24h_close"), r.get("mark_price")
            logo = f"https://oss.orderly.network/static/broker_symbol_logo/{base.upper()}_{b}.png" if b else f"https://oss.orderly.network/static/symbol_logo/{base.upper()}.png"
            rows.append(OneMarket(
                symbol=r["symbol"], base=base, display=(r.get("display_symbol_name") or "").strip() or base, broker_id=b,
                builder_name=names.get(b) if b else None, community=bool(b), logo_url=logo, last_price=c, mark_price=m,
                change_24h=((c - o) / o * 100) if o and c is not None else None, volume_24h=r.get("24h_amount"),
                open_interest_usd=(r["open_interest"] * m) if r.get("open_interest") is not None and m else None,
                funding_rate=r.get("est_funding_rate")))
        rows.sort(key=lambda x: -(x.volume_24h or 0))
        return OneMarketsResponse(rows=rows, total=len(rows), community=sum(x.community for x in rows),
                                  volume_24h=sum(x.volume_24h or 0 for x in rows), open_interest_usd=sum(x.open_interest_usd or 0 for x in rows),
                                  source=f"GET {orderly}/v1/public/futures", stale=stale, updated_at=ts(t))

    @router.get("/distributors", response_model=DistributorsResponse, summary="Distributor ranking (live distributors stats)")
    async def distributors():
        d, t, stale = await cached("one:distributors", 300, lambda: get_json(f"{data_api}/orderly/api/v1/distributors/stats"))
        items = [x for x in (d or []) if isinstance(x, dict)]
        ranked = sorted((x for x in items if float(x.get("Total Revenue Share") or 0) >= 100), key=lambda x: -float(x.get("Total Revenue Share") or 0))[:15]
        rows = [Distributor(rank=i + 1, name=x.get("Distributor Name") or "Anonymous", type=(x.get("Distributor Type") or "").title(),
                            tier=(x.get("Fee Tier") or "").title() or None, invitees=int(x.get("Number of Invitees") or 0),
                            builders=int(x.get("Number of Graduated Invitees") or 0), total_volume=float(x.get("Total Historical Volume") or 0),
                            earnings=float(x.get("Total Revenue Share") or 0), volume_30d=float(x.get("30D Invitee Volume") or 0))
                for i, x in enumerate(ranked)]
        return DistributorsResponse(rows=rows, active_distributors=len(items),
                                    total_volume=sum(float(x.get("Total Historical Volume") or 0) for x in items),
                                    total_paid=sum(float(x.get("Total Revenue Share") or 0) for x in items),
                                    tiers=[{"key": k, "taker_bps": b} for k, b in TIERS],
                                    source=f"GET {data_api}/orderly/api/v1/distributors/stats", stale=stale, updated_at=ts(t))

    @router.get("/boosted-applications/options", response_model=BoostedOptions, summary="Region and channel options for the boosted form")
    async def options():
        return BoostedOptions(regions=REGIONS, channels=CHANNELS)

    @router.post("/boosted-applications", response_model=BoostedApplicationOut, status_code=201,
                 summary="Store a boosted distributor application in our database only (never forwarded to Orderly)")
    async def apply(body: BoostedApplicationIn):
        await db.boosted_applications.create_index("email", unique=True)
        now = datetime.now(timezone.utc).isoformat()
        try:
            res = await db.boosted_applications.insert_one({**body.model_dump(), "created_at": now})
        except DuplicateKeyError:
            raise RequestValidationError([{"loc": ("body", "email"), "msg": "An application with this email already exists", "type": "value_error"}])
        return BoostedApplicationOut(id=str(res.inserted_id), full_name=body.full_name, created_at=now,
                                     message="Application received. It is stored in this app only.")

    return router
