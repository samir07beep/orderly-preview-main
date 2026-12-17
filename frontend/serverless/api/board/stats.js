const { send, allow, getJson } = require("../_lib/http");

const DEX = (process.env.DEX_API_BASE || "https://dex-api.orderly.network").replace(/\/+$/, "");
const PERIODS = new Set(["today", "daily", "weekly", "30d", "90d"]);

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const q = new URL(req.url, "http://x").searchParams;
  const period = PERIODS.has(q.get("period")) ? q.get("period") : "30d";
  const r = await getJson(`${DEX}/api/stats?period=${period}`, 60, 15000);
  if (!r.data) return send(res, 503, { message: "Stats unavailable" }, 5);
  send(res, 200, { ...r.data, period, source: r.stale ? "cached" : "live" }, 60);
};
