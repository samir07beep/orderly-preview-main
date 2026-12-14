import { useState } from "react";
import { Info, Wallet } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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
  const [picked, setPicked] = useState(null);
  const close = (v) => { onOpenChange(v); if (!v) setPicked(null); };
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-[400px] border-white/10 bg-[#1a1724] text-white" data-testid="wallet-dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-[18px]">Connect wallet</DialogTitle>
          <DialogDescription className="text-white/55">Choose a wallet to connect to Orderly.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2" data-testid="wallet-list">
          {WALLETS.map(([id, name, color]) => (
            <button key={id} type="button" onClick={() => setPicked(name)} data-testid={`wallet-option-${id}`} className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-[14px] transition-colors ${picked === name ? "border-[#6700ce] bg-[#6700ce]/10" : "border-white/10 hover:border-white/25 hover:bg-white/[0.03]"}`}>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg text-[12px] font-bold text-white" style={{ background: color }}>{name[0]}</span>
              {name}
            </button>
          ))}
        </div>
        {picked && (
          <div role="alert" className="flex gap-2 rounded-lg border border-[#f5b83d]/40 bg-[#f5b83d]/10 px-3 py-3 text-[13px] text-[#f5d58a]" data-testid="wallet-demo-notice">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Demo mode: wallet connection is not available in this preview. {picked} was not connected.</span>
          </div>
        )}
        <p className="flex items-center gap-1.5 text-[11px] text-white/40"><Wallet className="h-3.5 w-3.5" /> View-only preview — no wallet, signature or order is ever sent.</p>
      </DialogContent>
    </Dialog>
  );
};
