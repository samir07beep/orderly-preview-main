const { UP, ts, send, allow, getJson } = require("./_lib/http");

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const q = new URL(req.url, "http://x").searchParams;
  const days = Math.min(Math.max(parseInt(q.get("days") || "0", 10) || 0, 0), 5000);
  const r = await getJson(`${UP}/md/volume/daily_stats`, 600);
  let pts = (r.data || []).map((d) => {
    const date = d.dateString && d.dateString.length === 10 ? d.dateString : String(d.date).slice(0, 10);
    return { date, volume: parseFloat(d.volume) || 0 };
  });
  pts.sort((a, b) => (a.date < b.date ? -1 : 1));
  if (days) pts = pts.slice(-days);
  send(res, 200, {
    points: pts,
    source: `GET ${UP}/md/volume/daily_stats`,
    stale: r.stale,
    updated_at: ts(r.at),
  }, 600);
};
