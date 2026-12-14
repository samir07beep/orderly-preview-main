"""Idempotent scraper for orderly.network/docs: sitemap pages (.md) + navigation -> Mongo."""
import asyncio
import json
import os
import re
import sys
import time
from pathlib import Path

import httpx
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

from docs_render import render_page

load_dotenv(Path(__file__).parent / ".env")
BASE = os.environ["DOCS_SOURCE_BASE"].rstrip("/")
CONCURRENCY = 4
UA = {"User-Agent": "Mozilla/5.0 (compatible; orderly-clone-docs-sync/1.0)"}


def extract_tabs(html: str) -> list:
    u = html.replace('\\"', '"').replace("\\\\", "\\")
    i = u.find('"tabs":[{"tab"')
    if i < 0:
        return []
    arr, _ = json.JSONDecoder().raw_decode(u[i + 7:])
    return arr


async def get(client, url, tries=4):
    for n in range(tries):
        try:
            r = await client.get(url, headers=UA, timeout=30.0, follow_redirects=True)
            if r.status_code == 200:
                return r.text
            if r.status_code == 404:
                return None
        except httpx.HTTPError:
            pass
        await asyncio.sleep(1.5 * (n + 1))
    return None


async def navigation(client) -> list:
    home = await get(client, f"{BASE}/home")
    tabs = extract_tabs(home or "")
    out = []
    for t in tabs:
        groups = t.get("groups")
        if not groups:
            first = (t.get("pages") or [{}])[0].get("href")
            html = await get(client, f"{BASE}{first}") if first else None
            full = next((x for x in extract_tabs(html or "") if x.get("tab") == t["tab"] and x.get("groups")), None)
            groups = (full or {}).get("groups") or [{"group": t["tab"], "pages": t.get("pages", [])}]
            await asyncio.sleep(0.3)
        out.append({"tab": t["tab"], "groups": groups})
    return out


def flatten(nav: list) -> list[dict]:
    out = []

    def walk(pages, tab, group):
        for p in pages:
            if "href" in p:
                out.append({"path": p["href"], "title": p.get("sidebarTitle") or p.get("title") or p["href"].rsplit("/", 1)[-1].replace("-", " ").replace("_", " "), "tab": tab, "group": group, "openapi": p.get("openapi")})
            if "pages" in p:
                walk(p["pages"], tab, group)

    for t in nav:
        for g in t["groups"]:
            walk(g.get("pages", []), t["tab"], g.get("group"))
    return out


async def build(db):
    nav = (await db.docs_meta.find_one({"_id": "navigation"}))["tabs"]
    order = flatten(nav)
    pos = {o["path"]: i for i, o in enumerate(order)}
    n = 0
    async for d in db.docs_pages.find({}, {"path": 1, "raw": 1}):
        r = render_page(d["raw"])
        i = pos.get(d["path"])
        o = order[i] if i is not None else {}
        prev = order[i - 1] if i else None
        nxt = order[i + 1] if i is not None and i + 1 < len(order) else None
        r["title"] = r["title"] or o.get("title") or d["path"].rsplit("/", 1)[-1]
        await db.docs_pages.update_one({"_id": d["_id"]}, {"$set": {
            **r, "tab": o.get("tab"), "group": o.get("group"), "order": i if i is not None else 10**6,
            "method": (((o.get("openapi") or "").split(" ") + ["", ""])[1].upper() or None) if o.get("openapi") else None,
            "prev": prev and {"path": prev["path"], "title": prev["title"]}, "next": nxt and {"path": nxt["path"], "title": nxt["title"]},
        }})
        n += 1
    print("built", n, flush=True)


async def main():
    db = AsyncIOMotorClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
    await db.docs_pages.create_index("path", unique=True)
    if "--build-only" in sys.argv:
        await build(db)
        return
    async with httpx.AsyncClient(http2=False) as client:
        nav = await navigation(client)
        await db.docs_meta.update_one({"_id": "navigation"}, {"$set": {"tabs": nav, "fetched_at": time.time()}}, upsert=True)
        print("tabs:", [(t["tab"], len(t["groups"])) for t in nav], flush=True)
        sm = await get(client, f"{BASE}/sitemap.xml")
        urls = re.findall(r"<loc>([^<]+)</loc>", sm or "")
        paths = [u.split("/docs", 1)[1] or "/home" for u in urls]
        await db.docs_meta.update_one({"_id": "sitemap"}, {"$set": {"paths": paths, "fetched_at": time.time()}}, upsert=True)
        print("sitemap:", len(paths), flush=True)
        only_missing = "--missing" in sys.argv
        have = {d["path"] async for d in db.docs_pages.find({}, {"path": 1})} if only_missing else set()
        todo = [p for p in paths if p not in have]
        sem = asyncio.Semaphore(CONCURRENCY)
        done = {"ok": 0, "fail": []}

        async def one(p):
            async with sem:
                md = await get(client, f"{BASE}{p}.md")
                await asyncio.sleep(0.15)
            if md is None:
                done["fail"].append(p)
                return
            await db.docs_pages.update_one({"path": p}, {"$set": {"path": p, "raw": md, "fetched_at": time.time()}}, upsert=True)
            done["ok"] += 1
            if done["ok"] % 50 == 0:
                print("fetched", done["ok"], flush=True)

        await asyncio.gather(*(one(p) for p in todo))
        print("done ok:", done["ok"], "fail:", done["fail"], flush=True)
    await build(db)


if __name__ == "__main__":
    asyncio.run(main())
