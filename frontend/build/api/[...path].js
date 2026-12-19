const { UP, send, allow, getJson } = require("./_lib/http");

const OK = /^\/(v1|md|v2)\/[A-Za-z0-9._~\-\/]+$/;

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const url = new URL(req.url, "http://x");
  const path = "/" + (req.query.path || []).join("/");
  if (!OK.test(path)) return send(res, 404, { message: "Not found" }, 5);
  const r = await getJson(`${UP}${path}${url.search}`, 30);
  if (r.data === null) return send(res, 502, { message: "Upstream unavailable" }, 5);
  send(res, 200, r.data, 30);
};
