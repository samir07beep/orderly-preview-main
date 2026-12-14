import json
import logging
from pathlib import Path

from pymongo import UpdateOne

SEED_DIR = Path(__file__).parent / "seed"
logger = logging.getLogger("orderly.seed")


async def seed_content(db) -> None:
    """Idempotent: upserts partners by name and articles by slug from seed/*.json."""
    partners = json.loads((SEED_DIR / "partners.json").read_text())
    articles = json.loads((SEED_DIR / "blog_articles.json").read_text())
    p = await db.partners.bulk_write(
        [UpdateOne({"name": x["name"], "category": x["category"]}, {"$set": x}, upsert=True) for x in partners]
    )
    a = await db.blog_articles.bulk_write(
        [UpdateOne({"slug": x["slug"]}, {"$set": x}, upsert=True) for x in articles]
    )
    keep = {(x["name"], x["category"]) for x in partners}
    stale = [d["_id"] async for d in db.partners.find({}, {"name": 1, "category": 1})
             if (d["name"], d["category"]) not in keep]
    if stale:
        await db.partners.delete_many({"_id": {"$in": stale}})
    logger.info("seed: partners upserted=%s modified=%s, articles upserted=%s modified=%s",
                p.upserted_count, p.modified_count, a.upserted_count, a.modified_count)
