import asyncio
import json
import os
import re
from pathlib import Path
from typing import Any, Literal, Optional

import markdown as md
import nh3
from linkmap import rewrite_html
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/api")

ERR = "Data unavailable, please try again"
SEED = Path(__file__).parent / "seed"
SPACE = "orderlygov.eth"
VaultRange = Literal["24h", "7d", "30d", "all_time"]


def _vault_api() -> str:
    return os.environ["VAULT_API_BASE"].rstrip("/")


def _snapshot() -> str:
    return os.environ["SNAPSHOT_GRAPHQL_URL"]


def _dex() -> str:
    return os.environ["DEX_API_BASE"].rstrip("/")


def render_md(text: Optional[str]) -> str:
    if not text:
        return ""
    text = re.sub(r"ipfs://([A-Za-z0-9]+)", r"https://snapshot.4everland.link/ipfs/\1", text)
    html = md.markdown(text, extensions=["extra", "sane_lists", "nl2br"])
    return rewrite_html(nh3.clean(html, link_rel="noopener noreferrer nofollow", set_tag_attribute_values={"a": {"target": "_blank"}}))


def _vault(x: dict) -> dict:
    return {
        "vault_id": x["vault_id"], "name": x.get("vault_name"), "type": x.get("vault_type"), "status": x.get("status"),
        "description_html": render_md(x.get("description")), "manager": x.get("sp_name"), "asset": x.get("asset"),
        "tvl": x.get("tvl"), "apy_30d": x.get("30d_apy"), "lifetime_apy": x.get("lifetime_apy"),
        "lifetime_net_pnl": x.get("vault_lifetime_net_pnl"), "lp_count": x.get("lp_counts"), "age_days": x.get("vault_age"),
        "start_time": x.get("vault_start_time"), "performance_fee_rate": x.get("performance_fee_rate"),
        "share_price": x.get("est_main_share_price"), "lock_duration": x.get("lock_duration"),
        "min_deposit": x.get("min_deposit_amount"), "min_withdrawal": x.get("min_withdrawal_amount"),
        "chains": [c.get("chain_name") for c in x.get("supported_chains") or []], "vault_address": x.get("vault_address"),
        "broker_id": x.get("broker_id"),
        "valid_hpr": x.get("valid_hpr"), "recovery_apy_30d": x.get("recovery_30d_apy"), "total_shares": x.get("total_main_shares"),
        "gate_threshold_pct": x.get("gate_threshold_pct"), "gate_triggered": x.get("gate_triggered"), "hide_trades": x.get("hide_trades"),
        "manager_address": x.get("sp_address"), "manager_account_id": x.get("sp_account_id"),
    }


def _plugin(x: dict, full: bool = False) -> dict:
    out = {k: x.get(k) for k in ("id", "name", "description", "author", "version", "tags", "coverImages", "downloads", "installs",
                                 "stars", "isOfficial", "status", "npmName", "repoUrl", "license", "orderlyVersion", "updatedAt", "createdAt")}
    if full:
        out["readme_html"] = render_md(x.get("readme"))
        out["usage_prompt"] = x.get("usagePrompt")
        out["config_schema"] = x.get("configSchema")
    return out


def _seed_plugins() -> list[dict]:
    return json.loads((SEED / "marketplace_plugins.json").read_text())["plugins"]


PROPOSAL_FIELDS = "id title state start end created votes scores_total choices scores author type snapshot quorum link"


CHART_SEM = asyncio.Semaphore(4)


def setup(cached, http_client, ts, not_found_exc):
    def src(stale):
        return "cached" if stale else "live"

    async def get_json(url: str, params: Optional[dict] = None):
        r = await http_client().get(url, params=params, timeout=15.0)
        if r.status_code == 404:
            raise not_found_exc(url)
        r.raise_for_status()
        return r.json()

    async def sv(path: str, params: Optional[dict] = None):
        body = await get_json(f"{_vault_api()}/v1/public/strategy_vault/vault/{path}", params)
        if not body.get("success"):
            raise RuntimeError(body)
        return body["data"]

    async def gql(query: str, variables: dict):
        r = await http_client().post(_snapshot(), json={"query": query, "variables": variables}, timeout=15.0)
        r.raise_for_status()
        body = r.json()
        if body.get("errors"):
            raise RuntimeError(body["errors"])
        return body["data"]

    def need(d):
        if d is None:
            raise HTTPException(503, ERR)
        return d

    # ---------- Vaults ----------
    async def vault_rows():
        d, t, stale = await cached("sv:info", 60, lambda: sv("info"))
        d = need(d)
        rows = d["rows"] if isinstance(d, dict) else d
        return [_vault(x) for x in rows], t, stale

    @router.get("/vaults/overview", tags=["vaults"], summary="Strategy vaults totals (TVL, lifetime PnL, count, LPs)",
                responses={503: {"description": ERR}})
    async def vaults_overview():
        d, t, stale = await cached("sv:overall_info", 60, lambda: sv("overall_info"))
        d = need(d)
        return {"tvl": d.get("strategy_vaults_tvl"), "lifetime_net_pnl": d.get("strategy_vaults_lifetime_net_pnl"),
                "count": d.get("strategy_vaults_count"), "lp_count": d.get("strategy_vaults_lp_count"), "source": src(stale), "updated_at": ts(t)}

    @router.get("/vaults", tags=["vaults"], summary="All strategy vaults", responses={503: {"description": ERR}})
    async def vaults():
        rows, t, stale = await vault_rows()
        return {"items": rows, "source": src(stale), "updated_at": ts(t)}

    @router.get("/vaults/{vault_id}", tags=["vaults"], summary="One strategy vault", responses={404: {"description": "Vault not found"}, 503: {"description": ERR}})
    async def vault(vault_id: str):
        rows, t, stale = await vault_rows()
        hit = next((r for r in rows if r["vault_id"] == vault_id), None)
        if not hit:
            raise HTTPException(404, "Vault not found")
        return {**hit, "source": src(stale), "updated_at": ts(t)}

    @router.get("/vaults/{vault_id}/chart", tags=["vaults"], summary="Vault TVL / PnL performance chart",
                responses={404: {"description": "Vault not found"}, 503: {"description": ERR}})
    async def vault_chart(vault_id: str, type: Literal["TVL", "PNL"] = "TVL", range: VaultRange = "7d"):
        rows, _, _ = await vault_rows()
        if not any(r["vault_id"] == vault_id for r in rows):
            raise HTTPException(404, "Vault not found")
        async def fetch():
            for i in (0, 1, 2, 3):
                try:
                    async with CHART_SEM:
                        return await sv("performance_chart", {"vault_id": vault_id, "type": type, "time_range": range})
                except Exception:
                    if i == 3:
                        raise
                    await asyncio.sleep(0.6 * 2 ** i)
        d, t, stale = await cached(f"sv:chart:{vault_id}:{type}:{range}", 300, fetch, persist=True)
        d = need(d)
        pts = [{"ts": p["timestamp"], "value": p["value"]} for p in d.get("rows", [])]
        return {"vault_id": vault_id, "type": type, "range": range, "points": pts, "source": src(stale), "updated_at": ts(t)}

    # ---------- Staking ----------
    @router.get("/staking", tags=["staking"], summary="ORDER staking overview, VALOR pools and reward history",
                responses={503: {"description": ERR}})
    async def staking():
        base = "/v1/staking"
        ov, t, stale = await cached(f"{base}/overview", 60)
        v1, _, _ = await cached(f"{base}/valor/pool_info", 60)
        v2, _, _ = await cached(f"{base}/valor2/pool_info", 60)
        ov = need(ov)
        hist = sorted(ov.get("rows", []), key=lambda r: r["date"])
        return {
            "total_staked": ov.get("total_stake"),
            "history": [{"date": r["date"], "usd_reward": r.get("usd_reward"), "total_staked_usd": r.get("total_staked_usd"),
                         "apr": (r["usd_reward"] * 365 / r["total_staked_usd"]) if r.get("total_staked_usd") else None} for r in hist],
            "order_price": (v2 or v1 or {}).get("order_price_usdc"),
            "valor": v1 and {"price_usdc": v1.get("valor_price_usdc"), "treasury_pool_value": v1.get("treasury_pool_value"),
                             "next_settlement_date": v1.get("next_settlement_date"), "total_redeemed": v1.get("total_redeemed_amount"),
                             "revenue_rate": v1.get("revenue_rate"), "est_treasury_inflow": v1.get("est_treasury_inflow")},
            "valor2": v2 and {"price_esorder": float(v2["valor_price_esorder"]) if v2.get("valor_price_esorder") else None,
                              "treasury_pool_value": float(v2["treasury_pool_value"]) if v2.get("treasury_pool_value") else None,
                              "next_settlement_date": v2.get("next_settlement_date"), "revenue_rate": v2.get("revenue_rate"),
                              "est_treasury_inflow": v2.get("est_treasury_inflow"),
                              "total_redeemed": float(v2["total_redeemed_amount"]) if v2.get("total_redeemed_amount") else None},
            "source": src(stale), "updated_at": ts(t),
        }

    # ---------- Marketplace ----------
    async def plugin_list():
        async def fetch():
            body = await get_json(f"{_dex()}/api/marketplace/plugins", {"limit": 100})
            return body["plugins"]
        d, t, stale = await cached("mp:plugins", 300, fetch)
        if d is None:
            return _seed_plugins(), None, "seed"
        return d, t, src(stale)

    @router.get("/marketplace/plugins", tags=["marketplace"], summary="Builder Marketplace modules (live, seeded fallback)")
    async def plugins(tag: Optional[str] = None, source: Optional[Literal["official", "community"]] = None, q: str = Query("", max_length=80)):
        rows, t, s = await plugin_list()
        v = q.strip().lower()
        out = [_plugin(x) for x in rows
               if (not tag or tag in (x.get("tags") or []))
               and (not source or bool(x.get("isOfficial")) == (source == "official"))
               and (not v or v in f"{x.get('name')} {x.get('author')} {x.get('description')} {' '.join(x.get('tags') or [])}".lower())]
        tags: dict[str, int] = {}
        for x in rows:
            for tg in x.get("tags") or []:
                tags[tg] = tags.get(tg, 0) + 1
        return {"items": out, "total": len(rows), "tags": sorted(([k, n] for k, n in tags.items()), key=lambda p: (-p[1], p[0])),
                "source": s, "updated_at": ts(t)}

    @router.get("/marketplace/plugins/{plugin_id}", tags=["marketplace"], summary="Marketplace module detail with rendered README",
                responses={404: {"description": "Module not found"}})
    async def plugin(plugin_id: str):
        rows, _, _ = await plugin_list()
        if not any(x["id"] == plugin_id for x in rows):
            raise HTTPException(404, "Module not found")
        try:
            d, t, stale = await cached(f"mp:plugin:{plugin_id}", 300, lambda: get_json(f"{_dex()}/api/marketplace/plugins/{plugin_id}"))
        except not_found_exc:
            d, t, stale = None, None, False
        s = src(stale)
        if d is None:
            d, s = next((x for x in _seed_plugins() if x["id"] == plugin_id), None), "seed"
        if d is None:
            raise HTTPException(503, ERR)
        return {**_plugin(d, full=True), "source": s, "updated_at": ts(t)}

    # ---------- Governance (Snapshot) ----------
    @router.get("/governance/proposals", tags=["governance"], summary="orderlygov.eth Snapshot proposals, newest first",
                responses={503: {"description": ERR}})
    async def proposals(state: Literal["all", "active", "closed", "pending"] = "all"):
        q = f"""query($space:String!){{ space(id:$space){{ name about followersCount proposalsCount avatar }}
          proposals(first:100, where:{{space:$space}}, orderBy:"created", orderDirection:desc){{ {PROPOSAL_FIELDS} }} }}"""
        d, t, stale = await cached("snapshot:proposals", 60, lambda: gql(q, {"space": SPACE}))
        d = need(d)
        rows = [p for p in d["proposals"] if state == "all" or p["state"] == state]
        sp = d.get("space") or {}
        return {"space": {"name": sp.get("name"), "about": sp.get("about"), "followers": sp.get("followersCount"), "proposals": sp.get("proposalsCount")},
                "items": rows, "source": src(stale), "updated_at": ts(t)}

    @router.get("/governance/proposals/{proposal_id}", tags=["governance"], summary="Snapshot proposal with rendered body and voters",
                responses={404: {"description": "Proposal not found"}, 503: {"description": ERR}})
    async def proposal(proposal_id: str):
        if not re.fullmatch(r"0x[0-9a-fA-F]{64}|[A-Za-z0-9]{10,80}", proposal_id):
            raise HTTPException(404, "Proposal not found")
        q = f"""query($id:String!){{ proposal(id:$id){{ {PROPOSAL_FIELDS} body discussion space{{ id }} }}
          votes(first:200, where:{{proposal:$id}}, orderBy:"vp", orderDirection:desc){{ voter vp choice created reason }} }}"""
        d, t, stale = await cached(f"snapshot:proposal:{proposal_id}", 60, lambda: gql(q, {"id": proposal_id}), persist=False)
        d = need(d)
        p = dict(d.get("proposal") or {})
        if not p or (p.get("space") or {}).get("id") != SPACE:
            raise HTTPException(404, "Proposal not found")
        body = p.pop("body", "")
        p.pop("space", None)
        return {**p, "body_html": render_md(body), "voters": d.get("votes") or [], "source": src(stale), "updated_at": ts(t)}

    return router
