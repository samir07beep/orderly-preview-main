const { EXPLORER, ts, send, allow, getJson } = require("../../_lib/http");

const RES = new Set(["DAY", "WEEK", "MONTH", "YEAR"]);

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const id = req.query.chartId;
  if (!/^[A-Za-z0-9]{2,48}$/.test(id || "")) return send(res, 404, { message: "Not found" }, 5);
  const raw = new URL(req.url, "http://x").searchParams.get("resolution") || "DAY";
  if (!RES.has(raw)) return send(res, 422, { message: "Bad resolution" }, 5);
  const r = await getJson(`${EXPLORER}/stats-service/api/v1/lines/${id}?resolution=${raw}`, 900);
  if (r.data === null) return send(res, 503, { message: "Explorer stats unavailable" }, 5);
  send(res, 200, { data: r.data, source: r.stale ? "cached" : "live", updated_at: ts(r.at) }, 900);
};
