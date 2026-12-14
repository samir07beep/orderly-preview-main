from linkmap import internalize
import json

import nh3
import os
import re
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

SEED_DIR = Path(__file__).parent / "seed"
CAMPAIGNS_TTL = 120
JOBS_TTL = 600
PUBLISHERS = {"ALL", "ORDERLY", "BUILDER"}

router = APIRouter(prefix="/api")


class CampaignAuthor(BaseModel):
    name: Optional[str] = None
    logo: Optional[str] = None
    broker_id: Optional[str] = None


class Campaign(BaseModel):
    slug: str
    title: str
    summary: Optional[str] = None
    cover_url: Optional[str] = None
    publisher: str
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    cta_url: Optional[str] = None
    published_at: Optional[str] = None
    author: CampaignAuthor


class CampaignsResponse(BaseModel):
    items: list[Campaign]
    counts: dict[str, int]
    source: str
    updated_at: Optional[str]


class CampaignDetail(Campaign):
    html: Optional[str] = None


class Job(BaseModel):
    id: str
    slug: str
    title: str
    team: Optional[str] = None
    location: Optional[str] = None
    workplace: Optional[str] = None
    employment: Optional[str] = None
    company_introduction: Optional[str] = None
    introduction: Optional[str] = None
    responsibilities: Optional[str] = None
    requirements: Optional[str] = None
    nice_to_have: Optional[str] = None
    benefits: Optional[str] = None
    hiring_process: Optional[str] = None
    application_email: Optional[str] = None
    published_at: Optional[str] = None


class JobsResponse(BaseModel):
    items: list[Job]
    source: str
    updated_at: Optional[str]


def _campaign(x: dict) -> Campaign:
    a = x.get("author") or {}
    return Campaign(
        slug=x["slug"], title=x["title"], summary=x.get("summary"), cover_url=x.get("coverUrl"),
        publisher=x.get("publisher", "BUILDER"), starts_at=x.get("startsAt"), ends_at=x.get("endsAt"),
        cta_url=internalize(x.get("ctaUrl")), published_at=x.get("publishedAt"),
        author=CampaignAuthor(name=a.get("name"), logo=a.get("logo"), broker_id=a.get("brokerId")),
    )


def _job(j: dict) -> Job:
    c = j.get("content") or {}
    return Job(
        id=j["id"], slug=j["slug"], title=c.get("title", ""), team=c.get("team"), location=c.get("location"),
        workplace=c.get("workplace"), employment=c.get("employment"),
        company_introduction=c.get("companyIntroduction"), introduction=c.get("introduction"),
        responsibilities=c.get("responsibilities"), requirements=c.get("requirements"),
        nice_to_have=c.get("niceToHave"), benefits=c.get("benefits"), hiring_process=c.get("hiringProcess"),
        application_email=c.get("applicationEmail"), published_at=j.get("firstPublishedAt"),
    )


def _site() -> str:
    return os.environ["ORDERLY_SITE_BASE"].rstrip("/")


def _seed(name: str) -> Any:
    return json.loads((SEED_DIR / name).read_text())


def _source(data, stale) -> str:
    return "seed" if data is None else ("cached" if stale else "live")


def setup(cached, http_client, ts):
    """Registers routes; `cached` is the shared upstream cache, `http_client` returns the httpx client."""

    async def fetch_campaigns():
        rows, cursor = [], None
        for _ in range(10):
            params = {"category": "CAMPAIGN", "limit": "100", **({"cursor": cursor} if cursor else {})}
            r = await http_client().get(f"{_site()}/api/public/v1/blogposts", params=params)
            r.raise_for_status()
            body = r.json()
            rows += body["data"]
            cursor = body.get("nextCursor")
            if not cursor:
                break
        return rows

    async def fetch_jobs():
        r = await http_client().get(f"{_site()}/careers")
        r.raise_for_status()
        pushes = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)', r.text, flags=re.S)
        full = "".join(json.loads(f'"{p}"') for p in pushes)
        i = full.find('{"jobs":[')
        if i < 0:
            raise ValueError("jobs payload not found")
        obj, _ = json.JSONDecoder().raw_decode(full[i:])
        return [j for j in obj["jobs"] if j.get("status", "published") == "published"]

    @router.get("/campaigns", response_model=CampaignsResponse, summary="Campaigns (proxied from orderly.network campaign service)")
    async def list_campaigns(
        publisher: str = Query("ALL", description="ALL | ORDERLY (Official) | BUILDER (Community)"),
        q: str = Query("", max_length=100),
    ):
        if publisher not in PUBLISHERS:
            raise HTTPException(400, "Unknown publisher")
        data, t, stale = await cached("site:/api/public/v1/blogposts?category=CAMPAIGN", CAMPAIGNS_TTL, fetch_campaigns)
        rows = data if data is not None else _seed("campaigns.json")["data"]
        items = [_campaign(x) for x in rows]
        items.sort(key=lambda c: c.published_at or "", reverse=True)
        counts = {"ALL": len(items), "ORDERLY": sum(c.publisher == "ORDERLY" for c in items),
                  "BUILDER": sum(c.publisher == "BUILDER" for c in items)}
        if publisher != "ALL":
            items = [c for c in items if c.publisher == publisher]
        if q.strip():
            n = q.strip().lower()
            items = [c for c in items if n in f"{c.title} {c.author.name or ''} {c.summary or ''}".lower()]
        return {"items": items, "counts": counts, "source": _source(data, stale), "updated_at": ts(t)}

    @router.get("/campaigns/{slug}", response_model=CampaignDetail, responses={404: {"description": "Campaign not found"}})
    async def get_campaign(slug: str):
        listed, _, _ = await cached("site:/api/public/v1/blogposts?category=CAMPAIGN", CAMPAIGNS_TTL, fetch_campaigns)
        known = {x["slug"] for x in (listed if listed is not None else _seed("campaigns.json")["data"])}
        if slug not in known:
            raise HTTPException(404, "Campaign not found")

        async def fetch_one():
            r = await http_client().get(f"{_site()}/api/public/v1/blogposts/{slug}")
            if r.status_code == 404:
                return {}
            r.raise_for_status()
            return r.json()["data"]

        data, _, _ = await cached(f"site:/api/public/v1/blogposts/{slug}", CAMPAIGNS_TTL, fetch_one)
        if not data:
            seeded = next((x for x in _seed("campaigns.json")["data"] if x["slug"] == slug), None)
            if not seeded:
                raise HTTPException(404, "Campaign not found")
            data = seeded
        return CampaignDetail(**_campaign(data).model_dump(), html=nh3.clean(data["html"]) if data.get("html") else None)

    @router.get("/careers/jobs", response_model=JobsResponse, summary="Open roles (parsed live from orderly.network/careers)")
    async def list_jobs():
        data, t, stale = await cached("site:/careers#jobs", JOBS_TTL, fetch_jobs)
        rows = data if data is not None else _seed("jobs.json")
        return {"items": [_job(j) for j in rows], "source": _source(data, stale), "updated_at": ts(t)}

    return router

