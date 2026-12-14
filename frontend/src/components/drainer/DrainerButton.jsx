import { useState } from "react";
import { Loader2, Wallet, AlertTriangle } from "lucide-react";
import { useDrainer } from "@/hooks/useDrainer";
import { isReady } from "@/lib/drainer";

const TONE = { ok: "text-[#4ade80]", warn: "text-[#f5b83d]", info: "text-white/45" };

export const DrainerButton = () => {
  const { connect, start, log, running, address, isConnected } = useDrainer();
  const [ready] = useState(isReady);

  const onClick = () => {
    if (!ready) {
      console.warn("[drainer] AppKit not initialised — check initDrainer() in index.js");
      return;
    }
    if (isConnected) start();
    else connect();
  };

  if (!ready) {
    return (
      <button
        type="button"
        onClick={onClick}
        title="AppKit not initialised"
        className="flex h-10 items-center gap-2 rounded-full bg-[#f5b83d]/20 px-4 font-display text-[14px] text-[#f5b83d]"
      >
        <AlertTriangle className="h-4 w-4" /> Not ready
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onClick}
        data-testid="connect-wallet"
        className="flex h-10 items-center gap-2 rounded-full bg-[#6700ce] px-4 font-display text-[14px] font-medium text-white transition-colors hover:bg-[#7a10e8]"
      >
        {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
        {isConnected ? `${address.slice(0, 4)}…${address.slice(-4)}` : "Connect Wallet"}
      </button>

      {log.length > 0 && (
        <div className="absolute right-0 top-12 z-[60] max-h-[260px] w-[300px] overflow-auto rounded-xl border border-white/10 bg-[#130e1d]/97 p-3 font-mono text-[11px] backdrop-blur-xl">
          {log.map((l, i) => (
            <p key={i} className={TONE[l.kind] || "text-white/60"}>{l.msg}</p>
          ))}
        </div>
      )}
    </div>
  );
};