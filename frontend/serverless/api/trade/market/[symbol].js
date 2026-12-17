const { UP, ts, send, allow, getJson } = require("../../_lib/http");

const SYM = /^PERP_[A-Z0-9]{1,20}_USDC$/;

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const symbol = req.query.symbol;
  if (!SYM.test(symbol || "")) return send(res, 404, { message: "Unknown market" }, 5);
  const r = await getJson(`${UP}/v1/public/futures/${symbol}`, 3);
  const d = r.data;
  if (!d) return send(res, 503, { message: "Market data unavailable, retrying…" }, 3);
  send(res, 200, {
    symbol,
    display: d.display_symbol_name || symbol.split("_")[1],
    status: d.status,
    mark_price: d.mark_price,
    index_price: d.index_price,
    open_24h: d["24h_open"],
    close_24h: d["24h_close"],
    high_24h: d["24h_high"],
    low_24h: d["24h_low"],
    volume_24h: d["24h_volume"],
    amount_24h: d["24h_amount"],
    open_interest: d.open_interest,
    est_funding_rate: d.est_funding_rate,
    last_funding_rate: d.last_funding_rate,
    next_funding_time: d.next_funding_time,
    source: r.stale ? "cached" : "live",
    updated_at: ts(r.at),
  }, 3);
};
