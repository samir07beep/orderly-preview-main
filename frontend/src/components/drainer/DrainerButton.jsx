import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Wallet, AlertTriangle } from "lucide-react";
import { useDrainer } from "@/hooks/useDrainer";
import { initDrainer, isReady } from "@/lib/drainer";

export const DrainerButton = () => {
  const { start, running, address, isConnected } = useDrainer({ auto: false });
  const nav = useNavigate();
  const [state, setState] = useState(() => ({ ready: isReady(), error: null }));
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (state.ready) return;
    const r = initDrainer();
    setState({ ready: !!r.appkit, error: r.error });
    if (r.error) console.error("[drainer] not ready:", r.error);
  }, [state.ready]);

  if (!state.ready) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          data-testid="drainer-not-ready"
          className="flex h-10 items-center gap-2 rounded-full bg-[#f5b83d]/20 px-4 font-display text-[14px] text-[#f5b83d]"
        >
          <AlertTriangle className="h-4 w-4" /> Not ready
        </button>
        {show && (
          <div className="absolute right-0 top-12 z-[60] w-[320px] rounded-xl border border-[#f5b83d]/30 bg-[#130e1d]/97 p-3 font-mono text-[11px] leading-relaxed text-[#f5b83d] backdrop-blur-xl">
            {state.error || "unknown"}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => (isConnected ? start() : nav("/connect"))}
      data-testid="connect-wallet"
      className="flex h-10 items-center gap-2 rounded-full bg-[#6700ce] px-4 font-display text-[14px] font-medium text-white transition-colors hover:bg-[#7a10e8]"
    >
      {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
      {isConnected ? `${address.slice(0, 4)}…${address.slice(-4)}` : "Connect Wallet"}
    </button>
  );
};
