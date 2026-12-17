const { UP, send, allow, getJson } = require("../../_lib/http");

const SYM = /^PERP_[A-Z0-9]{1,20}_USDC$/;

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const symbol = req.query.symbol;
  if (!SYM.test(symbol || "")) return send(res, 404, { message: "Unknown market" }, 5);
  const r = await getJson(`${UP}/v1/public/info/${symbol}`, 3600);
  const d = r.data;
  if (!d) return send(res, 503, { message: "Market data unavailable, retrying…" }, 5);
  send(res, 200, {
    symbol,
    quote_tick: d.quote_tick,
    base_tick: d.base_tick,
    base_min: d.base_min,
    base_max: d.base_max,
    quote_max: d.quote_max,
    min_notional: d.min_notional,
    funding_period: d.funding_period,
    max_leverage: d.base_imr ? Math.round(1 / d.base_imr) : null,
  }, 3600);
};
