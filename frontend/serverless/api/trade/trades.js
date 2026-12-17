const { UP, ts, send, allow, getJson } = require("../_lib/http");

const SYM = /^PERP_[A-Z0-9]{1,20}_USDC$/;

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const q = new URL(req.url, "http://x").searchParams;
  const symbol = q.get("symbol") || "PERP_BTC_USDC";
  const limit = Math.min(Math.max(parseInt(q.get("limit") || "50", 10) || 50, 1), 100);
  if (!SYM.test(symbol)) return send(res, 404, { message: "Unknown market" }, 5);
  const r = await getJson(`${UP}/v1/public/market_trades?symbol=${symbol}&limit=${limit}`, 3);
  if (!r.data) return send(res, 503, { message: "Market data unavailable, retrying…" }, 3);
  const trades = (r.data.rows || []).map((x) => ({
    side: x.side, price: x.executed_price, size: x.executed_quantity, ts: x.executed_timestamp,
  }));
  send(res, 200, { symbol, trades, source: r.stale ? "cached" : "live", updated_at: ts(r.at) }, 3);
};
