import asyncio
import re
import time
from typing import Any, Literal, Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

router = APIRouter(prefix="/api/trade", tags=["trade"])

SYMBOL_RE = re.compile(r"PERP_[A-Z0-9]{1,20}_USDC")
Resolution = Literal["1m", "5m", "15m", "1h", "4h", "1d", "1w"]
TV_RES = {"1m": "1", "5m": "5", "15m": "15", "1h": "60", "4h": "240", "1d": "1D", "1w": "1W"}
SECONDS = {"1m": 60, "5m": 300, "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400, "1w": 604800}
ERR = "Market data unavailable, retrying…"
_last_candles: dict[tuple[str, str], tuple[Any, Optional[float]]] = {}


class MarketDetail(BaseModel):
    symbol: str
    display: str
    status: Optional[str] = None
    mark_price: Optional[float] = None
    index_price: Optional[float] = None
    open_24h: Optional[float] = None
    close_24h: Optional[float] = None
    high_24h: Optional[float] = None
    low_24h: Optional[float] = None
    volume_24h: Optional[float] = None
    amount_24h: Optional[float] = None
    open_interest: Optional[float] = None
    est_funding_rate: Optional[float] = None
    last_funding_rate: Optional[float] = None
    next_funding_time: Optional[int] = None
    source: str
    updated_at: Optional[str] = None


class MarketInfo(BaseModel):
    symbol: str
    quote_tick: float
    base_tick: float
    base_min: float
    base_max: float
    quote_max: Optional[float] = None
    min_notional: Optional[float] = None
    funding_period: Optional[int] = None
    max_leverage: Optional[int] = None


class Candle(BaseModel):
    time: int
    open: float
    high: float
    low: float
    close: float
    volume: float


class CandlesResponse(BaseModel):
    symbol: str
    resolution: Resolution
    candles: list[Candle]
    source: str
    updated_at: Optional[str] = None


class Trade(BaseModel):
    side: str
    price: float
    size: float
    ts: int


class TradesResponse(BaseModel):
    symbol: str
    trades: list[Trade]
    source: str
    updated_at: Optional[str] = None


class FundingPoint(BaseModel):
    rate: float
    ts: int


class FundingResponse(BaseModel):
    symbol: str
    history: list[FundingPoint]
    source: str
    updated_at: Optional[str] = None


_kline_lock = asyncio.Lock()
_kline_last = [0.0]
KLINE_GAP = 0.35


def setup(cached, ts, fetch_path):
    async def kline_fetch(path: str, alt: str):
        async with _kline_lock:
            for attempt in range(3):
                if attempt == 1:
                    path = alt
                wait = _kline_last[0] + KLINE_GAP - time.time()
                if wait > 0:
                    await asyncio.sleep(wait)
                _kline_last[0] = time.time()
                try:
                    return await fetch_path(path)
                except Exception as exc:
                    if attempt == 2 or "429" not in str(exc):
                        raise
                    await asyncio.sleep(1.0 * (attempt + 1))

    def src(stale: bool) -> str:
        return "cached" if stale else "live"

    async def known(symbol: str):
        if not SYMBOL_RE.fullmatch(symbol):
            raise HTTPException(404, "Unknown market")
        fut, _, _ = await cached("/v1/public/futures")
        if fut is None:
            raise HTTPException(503, ERR)
        if symbol not in {r["symbol"] for r in fut.get("rows", [])}:
            raise HTTPException(404, "Unknown market")

    def need(data):
        if data is None:
            raise HTTPException(503, ERR)
        return data

    @router.get("/market/{symbol}", response_model=MarketDetail, summary="Live ticker for one perp market",
                responses={404: {"description": "Unknown market"}, 503: {"description": ERR}})
    async def market(symbol: str):
        await known(symbol)
        d, t, stale = await cached(f"/v1/public/futures/{symbol}", 3, persist=False)
        d = need(d)
        return MarketDetail(
            symbol=symbol, display=d.get("display_symbol_name") or symbol.split("_")[1], status=d.get("status"),
            mark_price=d.get("mark_price"), index_price=d.get("index_price"), open_24h=d.get("24h_open"),
            close_24h=d.get("24h_close"), high_24h=d.get("24h_high"), low_24h=d.get("24h_low"),
            volume_24h=d.get("24h_volume"), amount_24h=d.get("24h_amount"), open_interest=d.get("open_interest"),
            est_funding_rate=d.get("est_funding_rate"), last_funding_rate=d.get("last_funding_rate"),
            next_funding_time=d.get("next_funding_time"), source=src(stale), updated_at=ts(t),
        )

    @router.get("/info/{symbol}", response_model=MarketInfo, summary="Tick / lot sizes and limits for a market",
                responses={404: {"description": "Unknown market"}, 503: {"description": ERR}})
    async def info(symbol: str):
        await known(symbol)
        d, _, _ = await cached(f"/v1/public/info/{symbol}", 3600)
        d = need(d)
        imr = d.get("base_imr")
        return MarketInfo(symbol=symbol, quote_tick=d["quote_tick"], base_tick=d["base_tick"], base_min=d["base_min"],
                          base_max=d["base_max"], quote_max=d.get("quote_max"), min_notional=d.get("min_notional"),
                          funding_period=d.get("funding_period"), max_leverage=round(1 / imr) if imr else None)

    @router.get("/candles", response_model=CandlesResponse, summary="OHLCV candles (TradingView kline history)",
                responses={404: {"description": "Unknown market"}, 503: {"description": ERR}})
    async def candles(symbol: str = "PERP_BTC_USDC", resolution: Resolution = "15m", count: int = Query(300, ge=10, le=1000)):
        await known(symbol)
        step = SECONDS[resolution]
        now = int(time.time())
        to = now - now % step + step
        frm = to - step * count
        path = f"/v1/tv/kline_history?symbol={symbol}&resolution={resolution}&from={frm}&to={to}"
        alt = f"/v1/tv/history?symbol={symbol}&resolution={TV_RES[resolution]}&from={frm}&to={to}"
        d, t, stale = await cached(path, 10, lambda: kline_fetch(path, alt), persist=False)
        if d is not None and d.get("s") == "ok":
            _last_candles[(symbol, resolution)] = (d, t)
        elif (symbol, resolution) in _last_candles:
            d, t = _last_candles[(symbol, resolution)]
            stale = True
        d = need(d)
        rows: list[dict[str, Any]] = []
        if d.get("s") == "ok":
            for i, tm in enumerate(d.get("t", [])):
                rows.append({"time": int(tm), "open": d["o"][i], "high": d["h"][i], "low": d["l"][i], "close": d["c"][i],
                             "volume": d["v"][i] if d.get("v") else 0})
        return CandlesResponse(symbol=symbol, resolution=resolution, candles=rows, source=src(stale), updated_at=ts(t))

    @router.get("/trades", response_model=TradesResponse, summary="Recent public trades for a market",
                responses={404: {"description": "Unknown market"}, 503: {"description": ERR}})
    async def trades(symbol: str = "PERP_BTC_USDC", limit: int = Query(50, ge=1, le=100)):
        await known(symbol)
        d, t, stale = await cached(f"/v1/public/market_trades?symbol={symbol}&limit={limit}", 3, persist=False)
        d = need(d)
        out = [Trade(side=r["side"], price=r["executed_price"], size=r["executed_quantity"], ts=r["executed_timestamp"]) for r in d.get("rows", [])]
        return TradesResponse(symbol=symbol, trades=out, source=src(stale), updated_at=ts(t))

    @router.get("/funding", response_model=FundingResponse, summary="Funding rate history for a market",
                responses={404: {"description": "Unknown market"}, 503: {"description": ERR}})
    async def funding(symbol: str = "PERP_BTC_USDC"):
        await known(symbol)
        d, t, stale = await cached(f"/v1/public/funding_rate_history?symbol={symbol}", 300, persist=False)
        d = need(d)
        out = [FundingPoint(rate=r["funding_rate"], ts=r["funding_rate_timestamp"]) for r in d.get("rows", [])[:30]]
        return FundingResponse(symbol=symbol, history=out, source=src(stale), updated_at=ts(t))

    return router
