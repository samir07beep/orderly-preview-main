const UP = (process.env.ORDERLY_API_BASE || "https://api.orderly.org").replace(/\/+$/, "");
const DATA = (process.env.DATA_API_BASE || "https://data-api.orderly.network").replace(/\/+$/, "");
const EXPLORER = (process.env.EXPLORER_BASE || "https://explorer.orderly.network").replace(/\/+$/, "");
const MAX_KEYS = 400;
const mem = new Map();

const ts = (at) => (at ? new Date(at).toISOString() : null);

function send(res, status, body, sMaxAge = 45) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", `public, s-maxage=${sMaxAge}, stale-while-revalidate=300`);
  res.end(JSON.stringify(body));
}

function allow(req, res) {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "GET,HEAD,OPTIONS");
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return false; }
  if (req.method !== "GET" && req.method !== "HEAD") {
    send(res, 405, { message: "Method not allowed" }, 0);
    return false;
  }
  return true;
}

async function getJson(url, ttl = 45, timeoutMs = 8000) {
  const hit = mem.get(url);
  const now = Date.now();
  if (hit && now - hit.at < ttl) return { data: hit.data, stale: false, at: hit.at };
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(url, {
      headers: { accept: "application/json", "user-agent": "orderly-clone/2.0" },
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const body = await res.json();
    if (body && body.success === false) throw new Error(body.message || "upstream error");
    const data = body && body.data !== undefined ? body.data : body;
    if (mem.size > MAX_KEYS) mem.delete(mem.keys().next().value);
    mem.set(url, { data, at: now });
    return { data, stale: false, at: now };
  } catch (err) {
    if (hit) return { data: hit.data, stale: true, at: hit.at };
    return { data: null, stale: true, at: null, error: err.message };
  }
}

module.exports = { UP, DATA, EXPLORER, ts, send, allow, getJson };
