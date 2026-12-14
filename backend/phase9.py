import asyncio
import html as H
import logging
import os
import re
import time
from datetime import datetime, timezone
from typing import Literal, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api")
log = logging.getLogger("phase9")
REFRESH_EVERY = 6 * 3600
Resolution = Literal["DAY", "WEEK", "MONTH", "YEAR"]


class AccountsOut(BaseModel):
    total_accounts: int
    new_accounts: Optional[int] = None
    total_addresses: Optional[int] = None
    date: Optional[str] = None
    source: str
    stale: bool
    updated_at: Optional[str] = None


class RefreshStatus(BaseModel):
    last_run_at: Optional[str] = None
    next_run_at: Optional[str] = None
    interval_hours: float
    running: bool
    results: dict
    history: list[dict]


def _meta(page: str, key: str) -> Optional[str]:
    m = re.search(rf'<meta (?:property|name)="{re.escape(key)}" content="([^"]*)"', page)
    return H.unescape(m.group(1)).strip() if m else None


def setup(cached, http_client, ts, db):
    site = os.environ["ORDERLY_SITE_BASE"].rstrip("/")
    explorer = os.environ["EXPLORER_BASE"].rstrip("/")
    data_api = os.environ["DATA_API_BASE"].rstrip("/")
    state = {"running": False, "next": time.time() + 20}

    async def get(url: str, as_json: bool = True):
        r = await http_client().get(url, timeout=20.0, follow_redirects=True)
        r.raise_for_status()
        return r.json() if as_json else r.text

    @router.get("/accounts/total", response_model=AccountsOut, tags=["live"], summary="Total Orderly accounts (live, data-api dashboard main)")
    async def total_accounts():
        d, t, stale = await cached("p9:dashboard-main", 900, lambda: get(f"{data_api}/orderly/api/v1/dashboard/orderly/main"))
        rows = sorted(((d or {}).get("rows") or []), key=lambda r: r.get("date") or "")
        if not rows:
            raise HTTPException(503, "Accounts unavailable")
        last = rows[-1]
        return AccountsOut(total_accounts=int(last.get("cumulative_accounts") or 0), new_accounts=last.get("new_accounts"),
                           total_addresses=last.get("cumulative_addresses"), date=last.get("date"),
                           source=f"GET {data_api}/orderly/api/v1/dashboard/orderly/main", stale=stale, updated_at=ts(t))

    async def stats(path: str, ttl: int):
        d, t, stale = await cached(f"p9:stats:{path}", ttl, lambda: get(f"{explorer}/stats-service/api/v1/{path}"))
        if d is None:
            raise HTTPException(503, "Explorer stats unavailable")
        return {"data": d, "source": "cached" if stale else "live", "updated_at": ts(t)}

    @router.get("/explorer-stats/lines", tags=["explorer"], summary="Charts & stats sections (stats-service /api/v1/lines)")
    async def lines():
        return await stats("lines", 3600)

    @router.get("/explorer-stats/lines/{chart_id}", tags=["explorer"], summary="One stats-service chart at a resolution")
    async def line(chart_id: str, resolution: Resolution = "DAY"):
        if not re.fullmatch(r"[A-Za-z0-9]{2,48}", chart_id):
            raise HTTPException(404, "Not found")
        return await stats(f"lines/{chart_id}?resolution={resolution}", 900)

    @router.get("/explorer-stats/counters", tags=["explorer"], summary="Explorer counters (stats-service /api/v1/counters)")
    async def counters():
        return await stats("counters", 300)

    async def refresh_blog() -> dict:
        sm = await get(f"{site}/sitemap.xml", as_json=False)
        slugs = re.findall(r"<loc>https?://[^<]*/blog/([^<\s/]+)</loc>", sm)
        known = {d["slug"] for d in await db.blog_articles.find({}, {"slug": 1}).to_list(5000)}
        added = 0
        failed = 0
        for slug in [s for s in slugs if s not in known][:40]:
            try:
                page = await get(f"{site}/blog/{slug}", as_json=False)
            except Exception as exc:
                log.warning("blog refresh %s failed: %s", slug, exc)
                failed += 1
                continue
            title = (_meta(page, "og:title") or slug).removesuffix(" | Orderly")
            desc = _meta(page, "og:description") or _meta(page, "description") or ""
            link = f"{site}/blog/{slug}"
            await db.blog_articles.update_one({"slug": slug}, {"$setOnInsert": {
                "slug": slug, "title": title, "summary": desc, "category": "Updates", "author": "Orderly",
                "published_at": (_meta(page, "article:published_time") or datetime.now(timezone.utc).isoformat())[:10],
                "cover_image": _meta(page, "og:image"), "read_time": 3, "featured": False, "keywords": [], "source": "refresh",
                "body_html": f"<p>{H.escape(desc)}</p><p><a href=\"{link}\" target=\"_blank\" rel=\"noopener noreferrer\">Read the full article on orderly.network</a></p>",
            }}, upsert=True)
            added += 1
        return {"source_count": len(slugs), "stored": await db.blog_articles.count_documents({}), "added": added, "failed": failed}

    async def refresh_partners() -> dict:
        page = await get(f"{site}/partners", as_json=False)
        cards = re.findall(r'<a href="(https?://[^"]+)"[^>]*>.*?<img src="([^"]+)" alt="([^"]+)"', page, re.S)
        known = {d["name"] for d in await db.partners.find({}, {"name": 1}).to_list(1000)}
        added = 0
        last = await db.partners.find_one(sort=[("order", -1)])
        order = (last or {}).get("order", 0)
        for url, logo, name in cards:
            name = H.unescape(name).strip()
            if not name or name in known:
                continue
            order += 1
            await db.partners.update_one({"name": name}, {"$setOnInsert": {
                "name": name, "category": "Ecosystem", "description": f"{name} is part of the Orderly ecosystem.",
                "logo": logo if logo.startswith("http") else f"{site}{logo}", "initials": name[:2].upper(), "color": "#1a0a2e",
                "url": url, "order": order, "source": "refresh"}}, upsert=True)
            known.add(name)
            added += 1
        return {"source_cards": len(cards), "stored": await db.partners.count_documents({}), "added": added}

    async def refresh_docs() -> dict:
        n = await db.docs_pages.count_documents({})
        return {"stored": n, "mode": "stored copy served (no automatic full-text re-scrape)"}

    async def run_once():
        if state["running"]:
            return
        state["running"] = True
        started = time.time()
        results = {}
        try:
            for name, fn in (("blog", refresh_blog), ("partners", refresh_partners), ("docs", refresh_docs)):
                try:
                    results[name] = {"ok": True, **(await fn())}
                except Exception as exc:
                    log.warning("refresh %s failed: %s", name, exc)
                    results[name] = {"ok": False, "error": str(exc)[:200]}
            await db.refresh_runs.insert_one({"at": datetime.now(timezone.utc).isoformat(), "seconds": round(time.time() - started, 1), "results": results})
        finally:
            state["running"] = False

    async def loop():
        await asyncio.sleep(20)
        while True:
            state["next"] = time.time() + REFRESH_EVERY
            await run_once()
            await asyncio.sleep(REFRESH_EVERY)

    @router.get("/trade/categories", tags=["trade"], summary="Market selector categories like the source: Community listed (broker_id), TradFi (rwa/info sessions), New (30d), Crypto")
    async def categories():
        info, t, stale = await cached("/v1/public/info", 600)
        rwa, _, _ = await cached("p9:rwa", 600, lambda: get(f"{os.environ['ORDERLY_API_BASE'].rstrip('/')}/v1/public/rwa/info"))
        sess = {r["symbol"]: r.get("market_session") for r in ((rwa or {}).get("data") or {}).get("rows", [])}
        now = time.time() * 1000
        out = {}
        for r in (info or {}).get("rows", []):
            s = r["symbol"]
            out[s] = {"community": bool(r.get("broker_id")), "builder": r.get("broker_id"), "tradfi": s in sess, "session": sess.get(s),
                      "new": bool(r.get("created_time")) and now - r["created_time"] < 30 * 86400000}
        return {"symbols": out, "updated_at": ts(t), "source": "cached" if stale else "live"}

    @router.get("/refresh/status", response_model=RefreshStatus, tags=["live"], summary="Scheduled content refresh: last run, counts and next run")
    async def refresh_status():
        runs = await db.refresh_runs.find({}, {"_id": 0}).sort("at", -1).to_list(5)
        nxt = datetime.fromtimestamp(state["next"], timezone.utc).isoformat() if state["next"] else None
        return RefreshStatus(last_run_at=runs[0]["at"] if runs else None, next_run_at=nxt, interval_hours=REFRESH_EVERY / 3600,
                             running=state["running"], results=runs[0]["results"] if runs else {}, history=runs)

    router.start_scheduler = lambda: asyncio.create_task(loop())
    return router
