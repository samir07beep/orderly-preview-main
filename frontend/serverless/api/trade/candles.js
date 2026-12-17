const { UP, ts, send, allow, getJson } = require("../_lib/http");

const SYM = /^PERP_[A-Z0-9]{1,20}_USDC$/;
const RES = { "1m": 60, "5m": 300, "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400, "1w": 604800 };
const TV = { "1m": "1", "5m": "5", "15m": "15", "1h": "60", "4h": "240", "1d": "1D", "1w": "1W" };

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const q = new URL(req.url, "http://x").searchParams;
  const symbol = q.get("symbol") || "PERP_BTC_USDC";
  const resolution = q.get("resolution") || "15m";
  const count = Math.min(Math.max(parseInt(q.get("count") || "300", 10) || 300, 10), 1000);
  if (!SYM.test(symbol)) return send(res, 404, { message: "Unknown market" }, 5);
  if (!RES[resolution]) return send(res, 422, { message: "Bad resolution" }, 5);

  const step = RES[resolution];
  const now = Math.floor(Date.now() / 1000);
  const to = now - (now % step) + step;
  const from = to - step * count;

  let r = await getJson(`${UP}/v1/tv/kline_history?symbol=${symbol}&resolution=${resolution}&from=${from}&to=${to}`, 10);
  if (!r.data || r.data.s !== "ok") {
    r = await getJson(`${UP}/v1/tv/history?symbol=${symbol}&resolution=${TV[resolution]}&from=${from}&to=${to}`, 10);
  }
  const d = r.data;
  if (!d) return send(res, 503, { message: "Market data unavailable, retrying…" }, 3);

  const candles = [];
  if (d.s === "ok") {
    for (let i = 0; i < (d.t || []).length; i++) {
      candles.push({ time: d.t[i], open: d.o[i], high: d.h[i], low: d.l[i], close: d.c[i], volume: d.v ? d.v[i] : 0 });
    }
  }
  send(res, 200, {
    symbol, resolution, candles,
    source: r.stale ? "cached" : "live",
    updated_at: ts(r.at),
  }, 10);
};
