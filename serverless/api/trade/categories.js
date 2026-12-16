const { UP, ts, send, allow, getJson } = require("../_lib/http");

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const [info, rwa] = await Promise.all([
    getJson(`${UP}/v1/public/info`, 600),
    getJson(`${UP}/v1/public/rwa/info`, 600),
  ]);
  const sess = {};
  for (const r of ((rwa.data && rwa.data.rows) || [])) sess[r.symbol] = r.market_session;
  const now = Date.now();
  const symbols = {};
  for (const r of ((info.data && info.data.rows) || [])) {
    symbols[r.symbol] = {
      community: Boolean(r.broker_id),
      builder: r.broker_id,
      tradfi: r.symbol in sess,
      session: sess[r.symbol] || null,
      new: Boolean(r.created_time) && now - r.created_time < 30 * 86400000,
    };
  }
  send(res, 200, { symbols, updated_at: ts(info.at), source: info.stale ? "cached" : "live" }, 600);
};
