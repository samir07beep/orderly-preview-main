import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, KeyRound, Wallet } from "lucide-react";
import { useAppKitAccount } from "@reown/appkit/react";
import { isReady, openModal } from "@/lib/drainer";
import { URLS } from "@/lib/links";

const WALLETS = [
  ["MetaMask", "eip155", "#f6851b"],
  ["Coinbase Wallet", "eip155", "#0052ff"],
  ["Rabby", "eip155", "#7084ff"],
  ["WalletConnect", "eip155", "#3b99fc"],
  ["Phantom", "solana", "#ab9ff2"],
  ["Solflare", "solana", "#f5a623"],
  ["Backpack", "solana", "#e33e3f"],
  ["Xverse", "bip122", "#12100f"],
];

export default function Connect() {
  const { isConnected } = useAppKitAccount();
  const nav = useNavigate();

  useEffect(() => {
    if (isConnected) nav("/one", { replace: true });
  }, [isConnected, nav]);

  const open = (namespace) => {
    if (!isReady()) return;
    openModal({ view: "Connect", namespace });
  };

  const tron = () => {
    if (window.tronLink?.request) window.tronLink.request({ method: "tron_requestAccounts" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#090610] text-white" data-testid="connect-page">
      <div className="container-o flex h-[72px] items-center">
        <Link to="/" className="flex items-center gap-2 text-[13px] text-white/55 hover:text-white" data-testid="connect-back">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <Link to="/" className="ml-auto">
          <img src="/images/orderly-logo.svg" alt="Orderly" className="h-6" />
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center px-5 pb-16">
        <div className="w-full max-w-[420px]">
          <h1 className="text-center font-display text-[28px] font-bold tracking-[-0.02em] md:text-[34px]" data-testid="connect-title">
            Welcome to Orderly One
          </h1>
          <p className="mt-3 text-center text-[14px] text-white/55">Connect your wallet to manage your DEX</p>

          <button
            type="button"
            onClick={() => open("eip155")}
            data-testid="connect-primary"
            className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6700ce] font-display text-[15px] font-semibold text-white transition-colors hover:bg-[#7a10e8]"
          >
            <Wallet className="h-4 w-4" /> Connect wallet
          </button>

          <div className="my-5 flex items-center gap-3 text-[12px] text-white/30">
            <span className="h-px flex-1 bg-white/10" /> or <span className="h-px flex-1 bg-white/10" />
          </div>

          <a
            href={URLS.sdkApi}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="connect-api-keys"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/12 text-[15px] text-white/80 transition-colors hover:border-white/25 hover:text-white"
          >
            <KeyRound className="h-4 w-4" /> Log in with API keys
          </a>

          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Choose a wallet</p>
          <div className="mt-3 grid grid-cols-2 gap-2" data-testid="connect-wallets">
            {WALLETS.map(([name, ns, color]) => (
              <button
                key={name}
                type="button"
                onClick={() => open(ns)}
                data-testid={`connect-${name.toLowerCase().replace(/\s+/g, "-")}`}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 px-3 py-2.5 text-left text-[13px] text-white/80 transition-colors hover:border-white/25 hover:bg-white/[0.03] hover:text-white"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white" style={{ background: color }}>
                  {name[0]}
                </span>
                <span className="truncate">{name}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={tron}
              data-testid="connect-tronlink"
              className="flex items-center gap-2.5 rounded-xl border border-white/10 px-3 py-2.5 text-left text-[13px] text-white/80 transition-colors hover:border-white/25 hover:bg-white/[0.03] hover:text-white"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#eb0029] text-[11px] font-bold text-white">T</span>
              <span className="truncate">TronLink</span>
            </button>
          </div>

          <p className="mt-8 text-center text-[11px] leading-relaxed text-white/35">
            By connecting a wallet or logging in with API keys, you agree to Orderly Network&apos;s{" "}
            <a href="https://orderly.network/docs/introduction/orderly-one/supplemental-terms-for-dexes" target="_blank" rel="noopener noreferrer" className="underline hover:text-white/60">Terms of Service</a>{" "}
            and consent to its{" "}
            <a href="https://orderly.network/docs/introduction/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline hover:text-white/60">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
