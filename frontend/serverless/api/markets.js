const { UP, ts, send, allow, getJson } = require("./_lib/http");

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const fut = await getJson(`${UP}/v1/public/futures`);
  const rows = [];
  for (const r of (fut.data && fut.data.rows) || []) {
    if (r.status !== "ACTIVE") continue;
    const o = r["24h_open"];
    const c = r["24h_close"];
    const m = r.mark_price;
    const oi = r.open_interest;
    rows.push({
      symbol: r.symbol,
      display: r.display_symbol_name || r.symbol.split("_")[1],
      mark_price: m,
      index_price: r.index_price,
      open_24h: o,
      change_24h: o && c != null ? ((c - o) / o) * 100 : null,
      volume_24h: r["24h_amount"],
      open_interest: oi,
      open_interest_usd: oi != null && m ? oi * m : null,
      funding_rate: r.est_funding_rate,
    });
  }
  send(res, 200, { rows, stale: fut.stale, updated_at: ts(fut.at) });
};
