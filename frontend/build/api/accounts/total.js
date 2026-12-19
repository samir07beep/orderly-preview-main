const { DATA, ts, send, allow, getJson } = require("../_lib/http");

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const r = await getJson(`${DATA}/orderly/api/v1/dashboard/orderly/main`, 900, 20000);
  const rows = ((r.data && r.data.rows) || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const last = rows[rows.length - 1];
  if (!last) return send(res, 503, { message: "Accounts unavailable" }, 5);
  send(res, 200, {
    total_accounts: parseInt(last.cumulative_accounts, 10) || 0,
    new_accounts: last.new_accounts,
    total_addresses: last.cumulative_addresses,
    date: last.date,
    source: `GET ${DATA}/orderly/api/v1/dashboard/orderly/main`,
    stale: r.stale,
    updated_at: ts(r.at),
  }, 900);
};
