import asyncio
import logging
import os
import time
from contextlib import suppress
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated, Any, Optional

import httpx
from bson import ObjectId
from dotenv import load_dotenv
from email_validator import EmailNotValidError, validate_email
from fastapi import APIRouter, FastAPI, Query
from fastapi.responses import JSONResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, BeforeValidator, ConfigDict, Field
from pymongo import ASCENDING, DESCENDING, IndexModel
import re
from fastapi import HTTPException
from seed_content import seed_content
import phase3
import phase4
import phase5
import phase6
import phase7
import phase8
import phase9
from linkmap import internalize, rewrite_html
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("orderly")

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
ORDERLY_API = os.environ['ORDERLY_API_BASE'].rstrip('/')
CACHE_TTL = int(os.environ.get('ORDERLY_CACHE_TTL', '45'))
HISTORY_TTL = 600

INDEXES: dict[str, list[IndexModel]] = {
    "newsletter_subscribers": [IndexModel([("email", ASCENDING)], name="email_unique", unique=True)],
    "upstream_cache": [IndexModel([("key", ASCENDING)], name="key_unique", unique=True)],
    "partners": [
        IndexModel([("order", ASCENDING)], name="order"),
        IndexModel([("category", ASCENDING), ("order", ASCENDING)], name="category_order"),
    ],
    "blog_articles": [
        IndexModel([("slug", ASCENDING)], name="slug_unique", unique=True),
        IndexModel([("published_at", DESCENDING)], name="published_desc"),
        IndexModel([("category", ASCENDING), ("published_at", DESCENDING)], name="category_published"),
    ],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


# ---------- Mongo models ----------
PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    id: Optional[PyObjectId] = Field(default=None, validation_alias="_id")

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls.model_validate(doc)

    def to_mongo(self) -> dict:
        data = self.model_dump(by_alias=True, exclude={"id"})
        if self.id:
            data["_id"] = ObjectId(self.id)
        return data


class Subscriber(BaseDocument):
    email: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Partner(BaseDocument):
    name: str
    category: str
    description: str
    logo: Optional[str] = None
    initials: str
    color: str
    url: Annotated[str, BeforeValidator(internalize)]
    order: int


class ArticleSummary(BaseDocument):
    slug: str
    title: str
    summary: str
    category: str
    author: str
    published_at: str
    cover_image: Optional[str] = None
    read_time: int
    featured: bool = False


class Article(ArticleSummary):
    keywords: list[str] = []
    body_html: Annotated[str, BeforeValidator(rewrite_html)]


class CacheEntry(BaseDocument):
    key: str
    data: Any
    fetched_at: float


# ---------- Upstream cache ----------
_mem: dict[str, CacheEntry] = {}
_locks: dict[str, asyncio.Lock] = {}
_next_try: dict[str, float] = {}
_http: Optional[httpx.AsyncClient] = None
upstream_calls: list[float] = []


async def _fetch_upstream(path: str) -> Any:
    upstream_calls.append(time.time())
    resp = await _http.get(f"{ORDERLY_API}{path}")
    resp.raise_for_status()
    body = resp.json()
    if isinstance(body, dict) and body.get("success") is False:
        raise ValueError(body.get("message", "upstream error"))
    return body["data"] if isinstance(body, dict) and "data" in body else body


class UpstreamNotFound(Exception):
    pass


async def cached(path: str, ttl: int = CACHE_TTL, fetch=None, persist: bool = True) -> tuple[Any, Optional[float], bool]:
    """Returns (data, fetched_at, stale). data is None if never fetched."""
    def fresh(e):
        return e and time.time() - e.fetched_at < ttl

    entry = _mem.get(path)
    if fresh(entry):
        return entry.data, entry.fetched_at, False
    lock = _locks.setdefault(path, asyncio.Lock())
    async with lock:
        entry = _mem.get(path)
        if fresh(entry):
            return entry.data, entry.fetched_at, False
        if time.time() < _next_try.get(path, 0):
            return (entry.data, entry.fetched_at, True) if entry else (None, None, True)
        try:
            data = await (fetch() if fetch else _fetch_upstream(path))
            entry = CacheEntry(key=path, data=data, fetched_at=time.time())
            _mem[path] = entry
            if len(_mem) > 3000:
                _mem.pop(next(iter(_mem)))
                _locks.pop(next(iter(_locks)), None)
            if persist:
                await db.upstream_cache.update_one({"key": path}, {"$set": entry.to_mongo()}, upsert=True)
            return data, entry.fetched_at, False
        except UpstreamNotFound:
            raise
        except Exception as exc:
            logger.warning("upstream %s failed: %s", path, exc)
            _next_try[path] = time.time() + 15
            if not entry and persist:
                doc = await db.upstream_cache.find_one({"key": path})
                if doc:
                    entry = CacheEntry.from_mongo(doc)
                    _mem[path] = entry
            if entry:
                return entry.data, entry.fetched_at, True
            return None, None, True


def _ts(t: Optional[float]) -> Optional[str]:
    return datetime.fromtimestamp(t, timezone.utc).isoformat() if t else None


async def network_stats() -> dict:
    (vol, vt, vs), (bal, bt, bs), (fut, ft, fs), (brk, kt, ks), (chn, ct, cs) = await asyncio.gather(
        cached("/v1/public/volume/stats"),
        cached("/v1/public/balance/stats"),
        cached("/v1/public/futures"),
        cached("/v1/public/broker/name"),
        cached("/v1/public/chain_info"),
    )
    rows = fut["rows"] if fut else None
    order = next((r for r in rows or [] if r["symbol"] == "PERP_ORDER_USDC"), None)
    return {
        "total_volume": vol["perp_volume_ltd"] if vol else None,
        "volume_ytd": vol["perp_volume_ytd"] if vol else None,
        "volume_30d": vol["perp_volume_last_30_days"] if vol else None,
        "volume_7d": vol["perp_volume_last_7_days"] if vol else None,
        "volume_last_1_day": vol["perp_volume_last_1_day"] if vol else None,
        "volume_today": vol["perp_volume_today"] if vol else None,
        "tvl": bal["total_holding"] if bal else None,
        "volume_24h": sum(float(r["24h_amount"] or 0) for r in rows) if rows else None,
        "open_interest": sum(float(r["open_interest"] or 0) * float(r["mark_price"] or 0) for r in rows) if rows else None,
        "markets_count": len(rows) if rows else None,
        "live_builders": len(brk["rows"]) if brk else None,
        "chains": len(chn["rows"]) if chn else None,
        "order_price": order["mark_price"] if order else None,
        "stale": any([vs, bs, fs, ks, cs]),
        "updated_at": _ts(min([t for t in (vt, bt, ft, kt, ct) if t], default=None)),
    }


# ---------- App ----------
app = FastAPI(
    title="Orderly Network Clone API",
    version="1.0.0",
    openapi_url="/api/openapi.json",
    docs_url="/api/docs",
    redoc_url=None,
)
api = APIRouter(prefix="/api")


class StatsResponse(BaseModel):
    total_volume: Optional[float]
    volume_ytd: Optional[float]
    volume_30d: Optional[float]
    volume_7d: Optional[float]
    volume_last_1_day: Optional[float]
    volume_today: Optional[float]
    tvl: Optional[float]
    volume_24h: Optional[float]
    open_interest: Optional[float]
    markets_count: Optional[int]
    live_builders: Optional[int]
    chains: Optional[int]
    order_price: Optional[float]
    stale: bool
    updated_at: Optional[str]


class Market(BaseModel):
    symbol: str
    display: str
    mark_price: Optional[float]
    index_price: Optional[float]
    open_24h: Optional[float]
    change_24h: Optional[float]
    volume_24h: Optional[float]
    open_interest: Optional[float]
    open_interest_usd: Optional[float]
    funding_rate: Optional[float]


class MarketsResponse(BaseModel):
    rows: list[Market]
    stale: bool
    updated_at: Optional[str]


class VolumePoint(BaseModel):
    date: str
    volume: float


class VolumeHistoryResponse(BaseModel):
    points: list[VolumePoint]
    source: str
    stale: bool
    updated_at: Optional[str]


class NewsletterIn(BaseModel):
    email: str = ""


class MessageOut(BaseModel):
    message: str


@api.get("/", response_model=MessageOut)
async def root():
    return {"message": "Orderly clone API"}


@api.get("/stats", response_model=StatsResponse, summary="Live network stats (cached ~45s)")
async def get_stats():
    return await network_stats()


@api.get("/markets", response_model=MarketsResponse, summary="Live perp markets")
async def get_markets():
    fut, ft, fs = await cached("/v1/public/futures")
    rows = []
    for r in (fut or {}).get("rows", []):
        if r.get("status") != "ACTIVE":
            continue
        o, c, m = r.get("24h_open"), r.get("24h_close"), r.get("mark_price")
        rows.append(Market(
            symbol=r["symbol"],
            display=r.get("display_symbol_name") or r["symbol"].split("_")[1],
            mark_price=m,
            index_price=r.get("index_price"),
            open_24h=o,
            change_24h=((c - o) / o * 100) if o and c is not None else None,
            volume_24h=r.get("24h_amount"),
            open_interest=r.get("open_interest"),
            open_interest_usd=(r["open_interest"] * m) if r.get("open_interest") is not None and m else None,
            funding_rate=r.get("est_funding_rate"),
        ))
    return {"rows": rows, "stale": fs, "updated_at": _ts(ft)}


@api.get("/volume/history", response_model=VolumeHistoryResponse, summary="Daily network volume history")
async def volume_history(days: int = Query(0, ge=0, le=5000, description="0 = all")):
    data, t, stale = await cached("/md/volume/daily_stats", ttl=HISTORY_TTL)
    pts = [VolumePoint(date=d["dateString"] if len(d["dateString"]) == 10 else d["date"][:10], volume=float(d["volume"] or 0)) for d in (data or [])]
    pts.sort(key=lambda p: p.date)
    if days:
        pts = pts[-days:]
    return {"points": pts, "source": f"GET {ORDERLY_API}/md/volume/daily_stats", "stale": stale, "updated_at": _ts(t)}


@api.post("/newsletter", response_model=MessageOut, status_code=201,
          responses={400: {"model": MessageOut}, 409: {"model": MessageOut}})
async def subscribe(body: NewsletterIn):
    try:
        email = validate_email(body.email.strip(), check_deliverability=False).normalized.lower()
    except EmailNotValidError:
        return JSONResponse(status_code=400, content={"message": "Please enter a valid email"})
    if await db.newsletter_subscribers.find_one({"email": email}):
        return JSONResponse(status_code=409, content={"message": "You're already subscribed"})
    try:
        await db.newsletter_subscribers.insert_one(Subscriber(email=email).to_mongo())
    except Exception:
        return JSONResponse(status_code=409, content={"message": "You're already subscribed"})
    return {"message": "Thanks for subscribing!"}


PARTNER_CATEGORIES = ["Builder", "Ecosystem", "Product"]
BLOG_CATEGORIES = ["Announcements", "Product", "Educational", "Thought-Leadership", "Ecosystem Spotlight", "Updates"]
SUMMARY_FIELDS = {"body_html": 0, "keywords": 0}


class PartnersResponse(BaseModel):
    items: list[Partner]
    total: int
    page: int
    pages: int
    page_size: int
    counts: dict[str, int]


class ArticlesResponse(BaseModel):
    items: list[ArticleSummary]
    total: int
    page: int
    pages: int
    page_size: int


class ArticleDetailResponse(BaseModel):
    article: Article
    latest: list[ArticleSummary]


class CategoriesResponse(BaseModel):
    categories: list[str]
    counts: dict[str, int]


def _pages(total: int, size: int) -> int:
    return max(1, -(-total // size))


@api.get("/partners", response_model=PartnersResponse, summary="Ecosystem partners (seeded), paginated")
async def list_partners(
    category: str = Query("All", description="All | Builder | Ecosystem | Product"),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
):
    if category != "All" and category not in PARTNER_CATEGORIES:
        raise HTTPException(400, "Unknown category")
    q = {} if category == "All" else {"category": category}
    total = await db.partners.count_documents(q)
    docs = await db.partners.find(q).sort("order", 1).skip((page - 1) * page_size).limit(page_size).to_list(page_size)
    counts = {c: await db.partners.count_documents({"category": c}) for c in PARTNER_CATEGORIES}
    counts["All"] = sum(counts.values())
    return {"items": [Partner.from_mongo(d) for d in docs], "total": total, "page": page,
            "pages": _pages(total, page_size), "page_size": page_size, "counts": counts}


@api.get("/blog/categories", response_model=CategoriesResponse, summary="Blog category tabs with counts")
async def blog_categories():
    counts = {c: await db.blog_articles.count_documents({"category": c}) for c in BLOG_CATEGORIES}
    counts["All"] = await db.blog_articles.count_documents({})
    return {"categories": ["All", *BLOG_CATEGORIES], "counts": counts}


@api.get("/blog/featured", response_model=list[ArticleSummary], summary="Featured (pinned) articles")
async def blog_featured():
    docs = await db.blog_articles.find({"featured": True}, SUMMARY_FIELDS).sort("published_at", -1).to_list(10)
    return [ArticleSummary.from_mongo(d) for d in docs]


@api.get("/blog/articles", response_model=ArticlesResponse, summary="Blog articles, newest first")
async def list_articles(
    category: str = Query("All"),
    q: str = Query("", max_length=100, description="Search in title/summary"),
    page: int = Query(1, ge=1),
    page_size: int = Query(6, ge=1, le=50),
):
    if category != "All" and category not in BLOG_CATEGORIES:
        raise HTTPException(400, "Unknown category")
    filt: dict = {} if category == "All" else {"category": category}
    if q.strip():
        rx = {"$regex": re.escape(q.strip()), "$options": "i"}
        filt["$or"] = [{"title": rx}, {"summary": rx}]
    total = await db.blog_articles.count_documents(filt)
    docs = await db.blog_articles.find(filt, SUMMARY_FIELDS).sort("published_at", -1) \
        .skip((page - 1) * page_size).limit(page_size).to_list(page_size)
    return {"items": [ArticleSummary.from_mongo(d) for d in docs], "total": total, "page": page,
            "pages": _pages(total, page_size), "page_size": page_size}


@api.get("/blog/articles/{slug}", response_model=ArticleDetailResponse,
         responses={404: {"description": "Article not found"}}, summary="Single article with full body")
async def get_article(slug: str):
    doc = await db.blog_articles.find_one({"slug": slug})
    if not doc:
        raise HTTPException(404, "Article not found")
    latest = await db.blog_articles.find({"slug": {"$ne": slug}}, SUMMARY_FIELDS).sort("published_at", -1).to_list(3)
    return {"article": Article.from_mongo(doc), "latest": [ArticleSummary.from_mongo(d) for d in latest]}


@api.get("/health/upstream", summary="Upstream call count in the last 60s")
async def upstream_health():
    now = time.time()
    upstream_calls[:] = [t for t in upstream_calls if now - t < 60]
    return {"calls_last_60s": len(upstream_calls), "cache_keys": list(_mem.keys()), "ttl_seconds": CACHE_TTL}


app.include_router(api)
app.include_router(phase3.setup(cached, lambda: _http, _ts))
app.include_router(phase4.setup(cached, lambda: _http, _ts, db, UpstreamNotFound))
app.include_router(phase5.setup(cached, _ts, _fetch_upstream))
app.include_router(phase6.setup(cached, lambda: _http, _ts, UpstreamNotFound))
app.include_router(phase7.setup(db))
app.include_router(phase8.setup(cached, lambda: _http, _ts, db))
p9_router = phase9.setup(cached, lambda: _http, _ts, db)
app.include_router(p9_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    global _http
    _http = httpx.AsyncClient(timeout=8.0, headers={"User-Agent": "orderly-clone/1.0"})
    app.state.index_task = asyncio.create_task(ensure_indexes())
    app.state.refresh_task = p9_router.start_scheduler()
    try:
        await seed_content(db)
    except Exception as exc:
        logger.error("seed failed: %s", exc)


@app.on_event("shutdown")
async def shutdown():
    app.state.index_task.cancel()
    app.state.refresh_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    await _http.aclose()
    client.close()
