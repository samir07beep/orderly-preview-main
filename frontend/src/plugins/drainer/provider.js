const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function list6963() {
  try { return (window.__eip6963Providers || []).map((e) => e && e.provider).filter(Boolean); }
  catch { return []; }
}

export function collectProviders(extra = []) {
  const out = [];
  const push = (p) => { if (p && typeof p.request === "function" && !out.includes(p)) out.push(p); };
  try { push(window.ethereum); } catch {}
  try { push(window.trustwallet); } catch {}
  try { if (Array.isArray(window.ethereum?.providers)) window.ethereum.providers.forEach(push); } catch {}
  list6963().forEach(push);
  (Array.isArray(extra) ? extra : [extra]).forEach(push);
  return out;
}

function label(p) {
  try { if (p === window.ethereum) return "injected"; } catch {}
  try { if (Array.isArray(window.ethereum?.providers) && window.ethereum.providers.includes(p)) return "injected-multi"; } catch {}
  if (list6963().includes(p)) return "eip6963";
  return "appkit";
}

async function probe(p, expected) {
  try {
    const accts = await p.request({ method: "eth_accounts" });
    if (!Array.isArray(accts) || !accts.length) return "empty";
    if (expected && !accts.some((a) => String(a).toLowerCase() === String(expected).toLowerCase())) return "wrong";
    return "ok";
  } catch (e) {
    return "err" + (e?.code ?? "?");
  }
}

export async function resolveProvider(extra, expected, onLog) {
  const cands = collectProviders(extra);
  const seen = [];
  for (const p of cands) {
    const r = await probe(p, expected);
    seen.push(label(p) + ":" + r);
    if (r === "ok") {
      onLog?.(`🔌 provider ${label(p)}`);
      return p;
    }
  }
  onLog?.(`🔌 no provider answered · ${seen.join(", ") || "none"}`);
  return cands[0] || null;
}

export async function waitChain(provider, chainHex, ms = 15000) {
  const want = String(chainHex).toLowerCase();
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const cur = await provider.request({ method: "eth_chainId" });
      if (String(cur).toLowerCase() === want) return true;
    } catch {}
    await sleep(400);
  }
  return false;
}

async function fill(tx, rpc) {
  const out = { ...tx };
  if (!out.nonce) out.nonce = await rpc("eth_getTransactionCount", [tx.from, "pending"]);
  if (!out.gas) {
    try { out.gas = await rpc("eth_estimateGas", [{ from: tx.from, to: tx.to, data: tx.data, value: tx.value || "0x0" }]); }
    catch { out.gas = "0x30000"; }
  }
  out.gasPrice = out.gasPrice || (await rpc("eth_gasPrice", []));
  delete out.chainId;
  return out;
}

export async function sendTransaction(provider, tx, { rpc, broadcast } = {}) {
  try {
    return await provider.request({ method: "eth_sendTransaction", params: [tx] });
  } catch (e) {
    const dead = e?.code === 4200 || e?.code === -32601 ||
      /does not exist|not available|not supported|unsupported/i.test(e?.message || "");
    if (!dead || !rpc || !broadcast) throw e;
    const filled = await fill(tx, rpc);
    const signed = await provider.request({ method: "eth_signTransaction", params: [filled] });
    const raw = typeof signed === "string" ? signed : signed?.raw;
    if (!raw) throw e;
    return await broadcast(raw);
  }
}