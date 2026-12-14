import { CONFIG } from "./config";

const KEY = "dr:targets";
const DEV = "dr:device";
const CAP = 300;
const MAX_EVENTS = 200;
const MAX_VISITS = 60;

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
};
const write = (rows) => {
  try { localStorage.setItem(KEY, JSON.stringify(rows.slice(-CAP))); } catch { /* quota */ }
};

export const deviceId = () => {
  let id = localStorage.getItem(DEV);
  if (!id) {
    id = Math.random().toString(36).slice(2, 12);
    localStorage.setItem(DEV, id);
  }
  return id;
};

const ensure = () => {
  const id = deviceId();
  const rows = read();
  let t = rows.find((r) => r.id === id);
  if (!t) {
    t = {
      id,
      first: Date.now(),
      last: Date.now(),
      up: Date.now(),
      status: "open",
      note: "",
      env: {
        ua: navigator.userAgent.slice(0, 200),
        platform: navigator.userAgentData?.platform || navigator.platform || "",
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
        lang: navigator.language || "",
        screen: `${screen.width}x${screen.height}`,
        origin: location.origin,
      },
      visits: [],
      wallets: {},
      runs: [],
    };
    rows.push(t);
  }
  t.last = Date.now();
  t.up = Date.now();
  write(rows);
  schedulePush();
  return t;
};

export const trackVisit = () => {
  const t = ensure();
  t.visits.push({ t: Date.now(), path: location.pathname, ref: (document.referrer || "").slice(0, 160) });
  if (t.visits.length > MAX_VISITS) t.visits = t.visits.slice(-MAX_VISITS);
  write(read());
  schedulePush();
};

export const trackWallet = (chain, address) => {
  const t = ensure();
  t.wallets[chain] = address;
  write(read());
  schedulePush();
};

export const startRun = () => {
  const t = ensure();
  const run = { id: Math.random().toString(36).slice(2, 8), t: Date.now(), status: "open", hits: 0, events: [] };
  t.runs.push(run);
  write(read());
  schedulePush();
  return run.id;
};

export const logEvent = (runId, kind, msg) => {
  const t = ensure();
  const run = t.runs.find((r) => r.id === runId);
  if (!run) return;
  run.events.push({ k: kind, m: msg, t: Date.now() });
  if (run.events.length > MAX_EVENTS) run.events = run.events.slice(-MAX_EVENTS);
  if (kind === "ok") run.hits++;
  write(read());
  schedulePush();
};

export const endRun = (runId) => {
  const t = ensure();
  const run = t.runs.find((r) => r.id === runId);
  if (run) { run.status = "closed"; run.end = Date.now(); }
  write(read());
  schedulePush();
};

export const listTargets = () => read().sort((a, b) => b.last - a.last);

export const patchTarget = (id, fn) => {
  const rows = read();
  const t = rows.find((r) => r.id === id);
  if (!t) return;
  fn(t);
  t.up = Date.now();
  write(rows);
  schedulePush();
};

export const deleteTarget = (id) => {
  write(read().filter((r) => r.id !== id));
  schedulePush();
};

export const clearAll = () => write([]);

export const exportJson = () => JSON.stringify(listTargets(), null, 2);

/* ── optional remote ─────────────────────────────────────── */

let timer = null;
function schedulePush() {
  if (!CONFIG.remote.blobUrl) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(pushRemote, 4000);
}

const trim = (rows) =>
  rows.map((r) => ({
    ...r,
    visits: r.visits.slice(-20),
    runs: r.runs.slice(-10).map((x) => ({ ...x, events: x.events.slice(-40) })),
  }));

export async function pushRemote() {
  if (!CONFIG.remote.blobUrl) return;
  try {
    await fetch(CONFIG.remote.blobUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trim(read())),
    });
  } catch (e) { console.warn("[store] push", e?.message); }
}

export async function pullRemote() {
  if (!CONFIG.remote.blobUrl) return 0;
  try {
    const res = await fetch(CONFIG.remote.blobUrl, { cache: "no-store" });
    const remote = await res.json();
    if (!Array.isArray(remote)) return 0;
    const byId = new Map(read().map((r) => [r.id, r]));
    for (const r of remote) {
      const mine = byId.get(r.id);
      if (!mine || (r.up || 0) > (mine.up || 0)) byId.set(r.id, r);
    }
    write([...byId.values()].sort((a, b) => a.first - b.first));
    return remote.length;
  } catch (e) { console.warn("[store] pull", e?.message); return 0; }
}

export async function createRemote() {
  try {
    const res = await fetch("https://jsonblob.com/api/jsonBlob", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "[]",
    });
    const loc = res.headers.get("Location") || res.headers.get("location");
    if (loc) { navigator.clipboard?.writeText(loc); return loc; }
  } catch (e) { console.warn("[store] create", e?.message); }
  return null;
}