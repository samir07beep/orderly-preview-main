const { UP, ts, send, allow, getJson } = require("./_lib/http");

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const [vol, bal, fut, brk, chn] = await Promise.all([
    getJson(`${UP}/v1/public/volume/stats`),
    getJson(`${UP}/v1/public/balance/stats`),
    getJson(`${UP}/v1/public/futures`),
    getJson(`${UP}/v1/public/broker/name`),
    getJson(`${UP}/v1/public/chain_info`),
  ]);
  const rows = fut.data && Array.isArray(fut.data.rows) ? fut.data.rows : null;
  const order = rows ? rows.find((r) => r.symbol === "PERP_ORDER_USDC") : null;
  const sum = (pick) =>
    rows ? rows.reduce((a, r) => a + (parseFloat(pick(r)) || 0), 0) : null;
  const times = [vol.at, bal.at, fut.at, brk.at, chn.at].filter(Boolean);
  send(res, 200, {
    total_volume: vol.data ? vol.data.perp_volume_ltd : null,
    volume_ytd: vol.data ? vol.data.perp_volume_ytd : null,
    volume_30d: vol.data ? vol.data.perp_volume_last_30_days : null,
    volume_7d: vol.data ? vol.data.perp_volume_last_7_days : null,
    volume_last_1_day: vol.data ? vol.data.perp_volume_last_1_day : null,
    volume_today: vol.data ? vol.data.perp_volume_today : null,
    tvl: bal.data ? bal.data.total_holding : null,
    volume_24h: sum((r) => r["24h_amount"]),
    open_interest: rows
      ? rows.reduce((a, r) => a + (parseFloat(r.open_interest) || 0) * (parseFloat(r.mark_price) || 0), 0)
      : null,
    markets_count: rows ? rows.length : null,
    live_builders: brk.data && brk.data.rows ? brk.data.rows.length : null,
    chains: chn.data && chn.data.rows ? chn.data.rows.length : null,
    order_price: order ? order.mark_price : null,
    stale: vol.stale || bal.stale || fut.stale || brk.stale || chn.stale,
    updated_at: ts(times.length ? Math.min(...times) : null),
  });
};
