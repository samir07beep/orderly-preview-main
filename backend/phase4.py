from linkmap import internalize
import base64
import hashlib
import os
import re
from typing import Any, Literal, Optional

from fastapi import APIRouter, HTTPException, Query, Request, Response
from pydantic import BaseModel

router = APIRouter(prefix="/api")

BOARD_TTL = 60
PAGE_SIZE = 20
Sort = Literal["volume", "pnl", "fee"]
Period = Literal["today", "daily", "weekly", "30d", "90d"]
BOARD_ERR = "Leaderboard unavailable, please try again"
EXPLORER_ERR = "Explorer data unavailable, please try again"

_img: dict[tuple[str, str], tuple[str, bytes, str]] = {}
_saved: set[tuple[str, str, str]] = set()


def _dex() -> str:
    return os.environ["DEX_API_BASE"].rstrip("/")


def _explorer() -> str:
    return os.environ["EXPLORER_BASE"].rstrip("/")


class DexToken(BaseModel):
    address: str
    chain: Optional[str] = None
    symbol: Optional[str] = None
    name: Optional[str] = None
    price: Optional[float] = None
    market_cap: Optional[float] = None
    image_url: Optional[str] = None


class DexRow(BaseModel):
    broker_id: Optional[str] = None
    name: Optional[str] = None
    is_anonymous: bool = False
    description: Optional[str] = None
    dex_url: Optional[str] = None
    website_url: Optional[str] = None
    x_link: Optional[str] = None
    telegram_link: Optional[str] = None
    discord_link: Optional[str] = None
    logo_url: Optional[str] = None
    banner_url: Optional[str] = None
    token: Optional[DexToken] = None
    total_volume: Optional[float] = None
    total_pnl: Optional[float] = None
    total_broker_fee: Optional[float] = None
    total_fee: Optional[float] = None
    last_updated: Optional[str] = None


class LeaderboardResponse(BaseModel):
    items: list[DexRow]
    total: int
    sort: Sort
    period: Period
    offset: int
    limit: int
    source: str
    updated_at: Optional[str] = None


class CountPair(BaseModel):
    allTime: int
    new: int


class BoardStats(BaseModel):
    total: CountPair
    graduated: CountPair
    demo: CountPair
    period: str
    source: str
    updated_at: Optional[str] = None


class DailyRow(BaseModel):
    date: str
    perp_volume: float = 0
    perp_taker_volume: float = 0
    perp_maker_volume: float = 0
    realized_pnl: float = 0
    broker_fee: float = 0
    total_fee: float = 0


class DexDetail(BaseModel):
    dex: DexRow
    daily: list[DailyRow]
    period: Period
    source: str
    updated_at: Optional[str] = None


def _store_image(broker: str, kind: str, data_url: Optional[str]) -> Optional[str]:
    if not data_url or not data_url.startswith("data:"):
        return data_url or None
    m = re.match(r"data:([\w/+.-]+);base64,(.*)", data_url, re.S)
    if not m:
        return None
    h = hashlib.md5(m.group(2)[:4096].encode() + str(len(m.group(2))).encode()).hexdigest()[:12]
    if _img.get((broker, kind), ("", b"", ""))[2] != h:
        _img[(broker, kind)] = (m.group(1), base64.b64decode(m.group(2)), h)
    return f"/api/board/image/{broker}/{kind}?v={h}"


def _row(x: dict, agg: Optional[dict] = None) -> dict:
    b = x.get("brokerId")
    anon = bool(x.get("isAnonymous")) or not b
    a = agg or x
    token = None
    if x.get("tokenAddress"):
        token = DexToken(address=x["tokenAddress"], chain=x.get("tokenChain"), symbol=x.get("tokenSymbol"), name=x.get("tokenName"),
                         price=x.get("tokenPrice"), market_cap=x.get("tokenMarketCap"), image_url=x.get("tokenImageUrl"))
    return DexRow(
        broker_id=b, name=None if anon else x.get("brokerName"), is_anonymous=anon,
        description=None if anon else x.get("description"),
        dex_url=None if anon else internalize(x.get("dexUrl")), website_url=None if anon else internalize(x.get("websiteUrl")) or None,
        x_link=None if anon else x.get("xLink") or None, telegram_link=None if anon else x.get("telegramLink") or None,
        discord_link=None if anon else x.get("discordLink") or None,
        logo_url=None if anon else _store_image(b, "logo", x.get("logo") or x.get("primaryLogo")),
        banner_url=None if anon else _store_image(b, "banner", x.get("banner")),
        token=None if anon else token,
        total_volume=a.get("totalVolume"), total_pnl=a.get("totalPnl"), total_broker_fee=a.get("totalBrokerFee"),
        total_fee=a.get("totalFee"), last_updated=a.get("lastUpdated"),
    ).model_dump()


def _source(stale: bool) -> str:
    return "cached" if stale else "live"


def setup(cached, http_client, ts, db, not_found_exc):
    async def get_json(url: str, params: Optional[dict] = None) -> Any:
        r = await http_client().get(url, params=params, timeout=15.0)
        if r.status_code in (404, 422):
            raise not_found_exc(url)
        r.raise_for_status()
        return r.json()

    async def save_images(broker_ids: list[str]):
        for b in broker_ids:
            for kind in ("logo", "banner"):
                hit = _img.get((b, kind))
                if not hit or (b, kind, hit[2]) in _saved:
                    continue
                _saved.add((b, kind, hit[2]))
                await db.board_images.update_one(
                    {"broker_id": b, "kind": kind},
                    {"$set": {"mime": hit[0], "data": hit[1], "hash": hit[2]}},
                    upsert=True,
                )

    @router.get("/board/leaderboard", response_model=LeaderboardResponse, summary="DEX leaderboard (proxied from dex-api.orderly.network)",
                responses={503: {"description": BOARD_ERR}})
    async def leaderboard(sort: Sort = "volume", period: Period = "30d", offset: int = Query(0, ge=0, le=5000)):
        async def fetch():
            body = await get_json(f"{_dex()}/api/leaderboard", {"sort": sort, "period": period, "limit": PAGE_SIZE, "offset": offset})
            rows = [_row(x) for x in body["data"]]
            await save_images([r["broker_id"] for r in rows if r["broker_id"]])
            return {"items": rows, "total": body.get("meta", {}).get("total", len(rows))}

        data, t, stale = await cached(f"dex:/api/leaderboard?sort={sort}&period={period}&offset={offset}", BOARD_TTL, fetch)
        if data is None:
            raise HTTPException(503, BOARD_ERR)
        return LeaderboardResponse(items=data["items"], total=data["total"], sort=sort, period=period, offset=offset,
                                   limit=PAGE_SIZE, source=_source(stale), updated_at=ts(t))

    @router.get("/board/stats", response_model=BoardStats, summary="DEX counts (total / graduated / demo) for a period",
                responses={503: {"description": "Stats unavailable"}})
    async def board_stats(period: Period = "30d"):
        data, t, stale = await cached(f"dex:/api/stats?period={period}", BOARD_TTL, lambda: get_json(f"{_dex()}/api/stats", {"period": period}))
        if data is None:
            raise HTTPException(503, "Stats unavailable")
        return BoardStats(**{**data, "period": period}, source=_source(stale), updated_at=ts(t))

    @router.get("/board/dex/{broker_id}", response_model=DexDetail, summary="DEX detail with daily breakdown",
                responses={404: {"description": "DEX not found"}, 503: {"description": "Failed to load DEX detail"}})
    async def dex_detail(broker_id: str, period: Period = "30d"):
        if not re.fullmatch(r"[A-Za-z0-9_.-]{1,80}", broker_id):
            raise HTTPException(404, "DEX not found")

        async def fetch():
            body = await get_json(f"{_dex()}/api/leaderboard/broker/{broker_id}", {"period": period})
            d = body.get("data") or {}
            if not d.get("dex"):
                raise not_found_exc(broker_id)
            row = _row(d["dex"], d.get("aggregated") or {})
            await save_images([broker_id])
            return {"dex": row, "daily": d.get("daily") or []}

        try:
            data, t, stale = await cached(f"dex:/api/leaderboard/broker/{broker_id}?period={period}", BOARD_TTL, fetch, persist=False)
        except not_found_exc:
            raise HTTPException(404, "DEX not found")
        if data is None:
            raise HTTPException(503, "Failed to load DEX detail")
        return DexDetail(dex=data["dex"], daily=data["daily"], period=period, source=_source(stale), updated_at=ts(t))

    @router.get("/board/image/{broker_id}/{kind}", summary="DEX logo / banner image (decoded from upstream base64)",
                responses={200: {"content": {"image/*": {}}}, 404: {"description": "No image"}})
    async def dex_image(broker_id: str, kind: Literal["logo", "banner"]):
        hit = _img.get((broker_id, kind))
        if not hit:
            doc = await db.board_images.find_one({"broker_id": broker_id, "kind": kind})
            if doc:
                hit = (doc["mime"], bytes(doc["data"]), doc["hash"])
                _img[(broker_id, kind)] = hit
        if not hit:
            raise HTTPException(404, "No image")
        return Response(content=hit[1], media_type=hit[0], headers={"Cache-Control": "public, max-age=86400"})

    # ---------- Explorer (Blockscout v2) ----------
    ALLOWED = [
        (r"stats", 15, True),
        (r"stats/charts/transactions", 600, True),
        (r"main-page/blocks", 4, True),
        (r"main-page/transactions", 4, True),
        (r"main-page/indexing-status", 60, True),
        (r"blocks", 10, False),
        (r"blocks/\d{1,12}|blocks/0x[0-9a-fA-F]{64}", 30, False),
        (r"blocks/(\d{1,12}|0x[0-9a-fA-F]{64})/transactions", 30, False),
        (r"transactions", 10, False),
        (r"transactions/0x[0-9a-fA-F]{64}", 30, False),
        (r"transactions/0x[0-9a-fA-F]{64}/(token-transfers|logs|internal-transactions)", 30, False),
        (r"addresses/0x[0-9a-fA-F]{40}", 20, False),
        (r"addresses/0x[0-9a-fA-F]{40}/(transactions|token-transfers|tokens|counters)", 20, False),
        (r"tokens", 60, False),
        (r"tokens/0x[0-9a-fA-F]{40}", 60, False),
        (r"tokens/0x[0-9a-fA-F]{40}/(transfers|holders|counters)", 30, False),
        (r"search", 30, False),
        (r"internal-transactions", 10, False),
        (r"optimism/(deposits|withdrawals|batches|output-roots)", 30, False),
        (r"optimism/(deposits|withdrawals|batches|output-roots)/count", 60, False),
        (r"addresses", 60, False),
        (r"smart-contracts", 60, False),
        (r"smart-contracts/counters", 300, False),
        (r"smart-contracts/0x[0-9a-fA-F]{40}", 300, False),
        (r"stats/charts/market", 600, False),
        (r"transactions/0x[0-9a-fA-F]{64}/(state-changes|raw-trace)", 30, False),
        (r"addresses/0x[0-9a-fA-F]{40}/(internal-transactions|logs|coin-balance-history|coin-balance-history-by-day)", 20, False),
        (r"blocks/(\d{1,12}|0x[0-9a-fA-F]{64})/withdrawals", 30, False),
        (r"search/check-redirect", 30, False),
    ]
    PERSIST_FIRST_PAGE = {"blocks", "transactions", "tokens"}

    @router.get("/explorer/{path:path}", summary="Orderly chain explorer data (proxied Blockscout API v2)",
                description="Whitelisted proxy of https://explorer.orderly.network/api/v2/{path}. Supported: stats, stats/charts/transactions, "
                            "main-page/blocks|transactions, blocks[/{n}[/transactions]], transactions[/{hash}[/token-transfers|logs]], "
                            "addresses[/{addr}[/transactions|token-transfers|tokens|counters|internal-transactions|logs|coin-balance-history[-by-day]]], tokens[/{addr}[/transfers|holders|counters]], internal-transactions, smart-contracts[/counters|/{addr}], stats/charts/market, optimism/deposits|withdrawals|batches|output-roots[/count], transactions/{hash}/state-changes|raw-trace|internal-transactions, search?q=.",
                responses={404: {"description": "Not found"}, 503: {"description": EXPLORER_ERR}})
    async def explorer(path: str, request: Request):
        rule = next((r for r in ALLOWED if re.fullmatch(r[0], path)), None)
        if not rule:
            raise HTTPException(404, "Not found")
        params = {k: v for k, v in request.query_params.items() if re.fullmatch(r"[a-z0-9_]{1,32}", k) and len(v) <= 120}
        if len(params) > 10:
            raise HTTPException(400, "Too many parameters")
        qs = "&".join(f"{k}={params[k]}" for k in sorted(params))
        persist = rule[2] or (path in PERSIST_FIRST_PAGE and not params)
        try:
            data, t, stale = await cached(f"explorer:{path}?{qs}", rule[1], lambda: get_json(f"{_explorer()}/api/v2/{path}", params), persist=persist)
        except not_found_exc:
            raise HTTPException(404, "Not found")
        if data is None:
            raise HTTPException(503, EXPLORER_ERR)
        return {"data": data, "source": _source(stale), "updated_at": ts(t)}

    return router
