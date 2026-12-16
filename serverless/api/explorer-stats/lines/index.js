const { EXPLORER, ts, send, allow, getJson } = require("../../_lib/http");

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const r = await getJson(`${EXPLORER}/stats-service/api/v1/lines`, 3600);
  if (r.data === null) return send(res, 503, { message: "Explorer stats unavailable" }, 5);
  send(res, 200, { data: r.data, source: r.stale ? "cached" : "live", updated_at: ts(r.at) }, 3600);
};
