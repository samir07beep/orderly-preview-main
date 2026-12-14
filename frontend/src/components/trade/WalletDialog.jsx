import { useEffect, useState } from "react";
import { Info, Wallet } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { isReady, openModal } from "@/lib/drainer";

const WALLETS = [
  ["metamask", "MetaMask", "#f6851b"],
  ["walletconnect", "WalletConnect", "#3b99fc"],
  ["coinbase", "Coinbase Wallet", "#0052ff"],
  ["rabby", "Rabby Wallet", "#7084ff"],
  ["okx", "OKX Wallet", "#111111"],
  ["binance", "Binance Wallet", "#f0b90b"],
  ["phantom", "Phantom", "#ab9ff2"],
];

export const WalletDialog = ({ open, onOpenChange }) => {
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFallback(false);
    if (!isReady()) { setFallback(true); return; }
    try {
      openModal();
      onOpenChange(false);
    } catch {
      setFallback(true);
    }
  }, [open, onOpenChange]);

  if (!fallback) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[400px] border-white/10 bg-[#1a1724] text-white" data-testid="wallet-dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-[18px]">Connect wallet</DialogTitle>
          <DialogDescription className="text-white/55">
            {isReady() ? "Choose a wallet to connect." : "Wallet modal unavailable — check the project ID."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2" data-testid="wallet-list">
          {WALLETS.map(([id, name, color]) => (
            <button
              key={id}
              type="button"
              onClick={() => { try { openModal(); } catch { /* noop */ } }}
              data-testid={`wallet-option-${id}`}
              className="flex w-full items-center gap-3 rounded-lg border border-white/10 px-4 py-3 text-left text-[14px] transition-colors hover:border-white/25 hover:bg-white/[0.03]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg text-[12px] font-bold text-white" style={{ background: color }}>{name[0]}</span>
              {name}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-white/40">
          <Wallet className="h-3.5 w-3.5" /> EVM · Solana · Bitcoin
        </p>
      </DialogContent>
    </Dialog>
  );
};