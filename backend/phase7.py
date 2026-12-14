import re
import time
from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

router = APIRouter(prefix="/api/docs", tags=["docs"])


class NavPage(BaseModel):
    path: str
    title: str
    method: Optional[str] = None


class NavGroup(BaseModel):
    group: str
    pages: list[NavPage]


class NavTab(BaseModel):
    tab: str
    href: str
    groups: list[NavGroup]


class Link(BaseModel):
    path: str
    title: str


class TocItem(BaseModel):
    id: str
    text: str
    level: int


class DocPage(BaseModel):
    path: str
    title: str
    description: Optional[str] = None
    html: str
    toc: list[TocItem]
    tab: Optional[str] = None
    group: Optional[str] = None
    method: Optional[str] = None
    prev: Optional[Link] = None
    next: Optional[Link] = None


class SearchHit(BaseModel):
    path: str
    title: str
    tab: Optional[str] = None
    group: Optional[str] = None
    snippet: str


class SearchResponse(BaseModel):
    query: str
    results: list[SearchHit]


class DocsStats(BaseModel):
    sitemap: int
    served: int
    coverage: float
    missing: list[str]


def setup(db):
    idx: dict = {"at": 0, "rows": []}

    async def index():
        if time.time() - idx["at"] > 600 or not idx["rows"]:
            idx["rows"] = [d async for d in db.docs_pages.find({}, {"_id": 0, "path": 1, "title": 1, "text": 1, "tab": 1, "group": 1, "order": 1})]
            idx["at"] = time.time()
        return idx["rows"]

    @router.get("/nav", response_model=list[NavTab], summary="Docs top tabs, sidebar groups and page order (from the source navigation)")
    async def nav():
        meta = await db.docs_meta.find_one({"_id": "navigation"})
        if not meta:
            raise HTTPException(503, "Docs not synced yet")
        methods = {d["path"]: d.get("method") async for d in db.docs_pages.find({"method": {"$ne": None}}, {"path": 1, "method": 1})}
        out = []
        for t in meta["tabs"]:
            groups = []
            for g in t["groups"]:
                pages = []

                def walk(ps):
                    for p in ps:
                        if "href" in p:
                            pages.append(NavPage(path=p["href"], title=(p.get("sidebarTitle") or p.get("title") or p["href"].rsplit("/", 1)[-1].replace("-", " ").title()).replace("`", ""), method=methods.get(p["href"])))
                        if "pages" in p:
                            walk(p["pages"])
                walk(g.get("pages", []))
                groups.append(NavGroup(group=g.get("group") or t["tab"], pages=pages))
            first = next((p.path for g in groups for p in g.pages), "/home")
            out.append(NavTab(tab=t["tab"], href=first, groups=groups))
        return out

    @router.get("/page", response_model=DocPage, summary="One rendered docs page by its source path",
                responses={404: {"description": "Page not found"}})
    async def page(path: str = Query(..., max_length=300, examples=["/home"])):
        p = "/" + path.strip("/") if path.strip("/") else "/home"
        d = await db.docs_pages.find_one({"path": p}, {"_id": 0, "raw": 0, "text": 0, "fetched_at": 0, "order": 0})
        if not d or not d.get("html"):
            raise HTTPException(404, "Page not found")
        return DocPage(**d)

    @router.get("/search", response_model=SearchResponse, summary="Search docs titles and content")
    async def search(q: str = Query(..., min_length=1, max_length=100), limit: int = Query(20, ge=1, le=50)):
        terms = [t for t in re.findall(r"[a-z0-9_]+", q.lower()) if len(t) > 1] or [q.lower().strip()]
        phrase = q.lower().strip()
        hits = []
        for r in await index():
            title, text = (r.get("title") or "").lower(), (r.get("text") or "").lower()
            if not all(t in title or t in text for t in terms):
                continue
            score = (50 if phrase in title else 0) + sum(10 for t in terms if t in title) + (5 if phrase in text else 0) + min(sum(text.count(t) for t in terms), 30) * 0.2
            pos = text.find(phrase) if phrase in text else text.find(terms[0])
            src = r.get("text") or ""
            snippet = (("…" if pos > 60 else "") + src[max(0, pos - 60): pos + 140] + "…") if pos >= 0 else src[:160]
            hits.append((score, -r.get("order", 0), SearchHit(path=r["path"], title=r.get("title") or r["path"], tab=r.get("tab"), group=r.get("group"), snippet=snippet)))
        hits.sort(key=lambda h: (h[0], h[1]), reverse=True)
        return SearchResponse(query=q, results=[h[2] for h in hits[:limit]])

    @router.get("/stats", response_model=DocsStats, summary="Docs pages served vs source sitemap")
    async def stats():
        sm = await db.docs_meta.find_one({"_id": "sitemap"}) or {"paths": []}
        have = {d["path"] async for d in db.docs_pages.find({"html": {"$exists": True}}, {"path": 1})}
        missing = [p for p in sm["paths"] if p not in have]
        n = len(sm["paths"])
        return DocsStats(sitemap=n, served=n - len(missing), coverage=round((n - len(missing)) / n * 100, 2) if n else 0, missing=missing)

    return router
