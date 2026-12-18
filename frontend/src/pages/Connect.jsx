import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Key, Wallet, X, Info } from "lucide-react";
import { useAppKitAccount } from "@reown/appkit/react";
import { isReady, openModal } from "@/lib/drainer";

const VARS = {
  "--bg-base": "#0b0a10",
  "--bg-surface-primary": "#131019",
  "--bg-primary": "#ffffff",
  "--bg-secondary": "rgba(255,255,255,0.08)",
  "--bg-primary-subtle": "rgba(156,117,255,0.08)",
  "--fg-base": "#ffffff",
  "--fg-primary": "#ffffff",
  "--fg-secondary": "rgba(255,255,255,0.62)",
  "--fg-placeholder": "rgba(255,255,255,0.42)",
  "--fg-brand": "#9C75FF",
  "--line-subtle": "rgba(255,255,255,0.08)",
  "--line-strong": "rgba(255,255,255,0.2)",
};

const Glyph = () => (
  <svg viewBox="0 0 1201 1201" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full" aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M599.643 219.43L601.453 219.43C696.91 219.652 784.115 255.004 850.824 313.242C855.551 317.369 852.557 324.942 846.282 324.942L354.814 324.942C348.539 324.942 345.546 317.369 350.273 313.242C416.981 255.004 504.186 219.652 599.643 219.43Z" fill="white" />
    <path fillRule="evenodd" clipRule="evenodd" d="M452.439 703.825C449.715 699.941 445.329 697.5 440.585 697.5L243.658 697.5C237.953 697.5 233.794 702.909 235.412 708.38C282.037 865.935 427.864 980.89 600.54 980.89C773.216 980.89 919.043 865.935 965.668 708.38C967.286 702.909 963.127 697.5 957.422 697.5L760.498 697.5C755.754 697.5 751.368 699.941 748.644 703.825C715.951 750.444 661.805 780.921 600.542 780.921C539.278 780.921 485.133 750.444 452.439 703.825Z" fill="white" />
    <path fillRule="evenodd" clipRule="evenodd" d="M743.928 490.039C747.409 494.566 752.71 497.405 758.42 497.405L955.787 497.405C961.545 497.405 965.714 491.908 963.996 486.412C949.081 438.698 925.03 395.021 893.891 357.427C891.299 354.298 887.427 352.531 883.364 352.531L317.726 352.531C313.663 352.531 309.791 354.298 307.199 357.427C276.06 395.02 252.008 438.698 237.094 486.412C235.376 491.908 239.545 497.405 245.303 497.405L442.67 497.405C448.38 497.405 453.682 494.566 457.163 490.039C490.209 447.065 542.143 419.368 600.545 419.368C658.948 419.368 710.881 447.065 743.928 490.039Z" fill="white" />
    <path fillRule="evenodd" clipRule="evenodd" d="M775.206 669.889C771.478 669.889 768.945 666.09 770.233 662.592C777.396 643.13 781.308 622.096 781.308 600.148C781.308 576.222 776.659 553.381 768.216 532.48C766.792 528.955 769.329 525.016 773.13 525.016L966.727 525.016C970.873 525.016 974.453 527.94 975.19 532.019C979.185 554.126 981.27 576.897 981.27 600.154C981.27 621.479 979.517 642.393 976.147 662.762C975.463 666.899 971.855 669.889 967.662 669.889L775.206 669.889ZM430.853 662.592C432.141 666.09 429.607 669.889 425.88 669.889L233.423 669.889C229.23 669.889 225.623 666.899 224.938 662.762C221.569 642.393 219.815 621.478 219.815 600.154C219.815 576.897 221.901 554.126 225.895 532.019C226.632 527.94 230.212 525.016 234.358 525.016L427.956 525.016C431.757 525.016 434.293 528.955 432.87 532.48C424.426 553.381 419.778 576.222 419.778 600.148C419.778 622.096 423.689 643.13 430.853 662.592Z" fill="white" />
  </svg>
);

const Arb = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
    <path d="M11.9746 0.75C12.2706 0.7506 12.5661 0.823148 12.8262 0.975586L21.1045 5.74902C21.6357 6.05531 21.96 6.61419 21.96 7.22656V16.7734C21.96 17.3858 21.6357 17.9447 21.1045 18.251L19.6309 19.1006L19.6367 19.1152L17.4658 20.3672L17.4609 20.3535L16.5967 20.8525L16.6006 20.8633L14.4307 22.1152L14.4268 22.1055L12.8359 23.0244C12.5657 23.1775 12.2767 23.25 11.9795 23.25C11.6824 23.2499 11.3851 23.1775 11.124 23.0244L9.54102 22.1104L9.54004 22.1152L7.36914 20.8633L7.37109 20.8574L6.50684 20.3584L6.50391 20.3682L4.33398 19.1162L4.33691 19.1064L2.85547 18.251C2.32415 17.9447 2 17.3859 2 16.7734V7.22656C2 6.61414 2.32415 6.05529 2.85547 5.74902L11.124 0.975586C11.3926 0.82337 11.6792 0.750849 11.9746 0.75Z" fill="currentColor" fillOpacity="0.98" />
  </svg>
);

export default function Connect() {
  const { isConnected } = useAppKitAccount();
  const nav = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from || "/one";

  useEffect(() => {
    if (isConnected) nav(from, { replace: true });
  }, [isConnected, nav, from]);

  const open = () => {
    if (!isReady()) return;
    openModal({ view: "Connect" });
  };

  return (
    <div className="orderly min-h-screen bg-[var(--bg-base)] text-[var(--fg-base)] antialiased" style={VARS} data-testid="connect-page">
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
        }}
      />

      <header className="sticky top-0 z-50 border-b border-[var(--line-subtle)] bg-[var(--bg-base)]/80 backdrop-blur-[12px]">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-6 md:h-[100px] xl:px-20">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Link to="/" className="flex h-8 items-center gap-2" aria-label="Orderly One home" data-testid="connect-logo">
              <img src="/images/orderly-logo.svg" alt="Orderly" className="h-8 w-auto shrink-0" />
              <span className="rounded-md bg-[var(--bg-primary-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--fg-brand)]">Beta</span>
            </Link>
          </div>
          <nav className="hidden min-w-0 flex-1 items-center justify-end gap-6 px-6 xl:flex">
            {[["Leaderboard", "/board"], ["Markets", "/dashboard"], ["Marketplace", "/marketplace"], ["Distributor", "/one/distributor"]].map(([label, href]) => (
              <Link key={label} to={href} className="whitespace-nowrap text-base font-medium leading-[120%] text-[var(--fg-secondary)] transition-colors hover:text-[var(--fg-base)]">{label}</Link>
            ))}
            <a href="https://app.orderly.network/staking" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap text-base font-medium leading-[120%] text-[var(--fg-secondary)] transition-colors hover:text-[var(--fg-base)]">Staking</a>
            <a href="https://app.orderly.network/vaults" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap text-base font-medium leading-[120%] text-[var(--fg-secondary)] transition-colors hover:text-[var(--fg-base)]">Vaults</a>
          </nav>
          <div className="relative flex shrink-0 items-center gap-2 md:gap-4">
            <button type="button" className="inline-flex h-8 min-w-[62px] items-center justify-center gap-1 rounded-[24px] bg-[var(--bg-secondary)] px-3 text-[12px] font-medium text-[var(--fg-base)] transition-opacity hover:opacity-90 md:h-10 md:min-w-[68px] md:text-[14px]">
              English <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-[1] flex min-h-[calc(100vh-56px)] items-center justify-center px-4 py-6 md:min-h-[calc(100vh-100px)] md:py-10">
        <div className="w-full max-w-[520px]">
          <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-surface-primary)] p-4 sm:p-7">

            <div className="mb-6 grid min-h-[52px] w-full grid-cols-[20px_minmax(0,1fr)] content-center items-center gap-1 rounded-lg bg-[var(--bg-primary-subtle)] px-3 py-3 text-[12px] font-medium leading-[120%] text-[var(--fg-brand)]">
              <Info className="mt-px h-5 w-5 shrink-0" />
              <div className="flex min-w-0 items-center gap-3">
                <a href="https://dex.orderly.network/en/orderly-updates/wld-perpetual-market-delisting" target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 hover:underline">$WLD Perpetual Market Delisting</a>
                <button type="button" aria-label="Dismiss announcement" className="flex shrink-0 items-center text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"><X className="h-3.5 w-3.5" /></button>
              </div>
            </div>

            <div className="mb-6 flex w-full flex-col items-center sm:mb-9" style={{ containerType: "inline-size" }}>
              <div className="mb-3 h-12 w-12 sm:mb-5 sm:h-14 sm:w-14"><Glyph /></div>
              <h1 className="mb-2 max-w-full whitespace-nowrap text-center font-medium text-[var(--fg-primary)]" style={{ fontSize: "clamp(1rem, 6cqi, 1.5rem)" }} data-testid="connect-title">
                Welcome to Orderly&nbsp;One
              </h1>
              <p className="text-center text-sm font-medium text-[var(--fg-secondary)]">Connect your wallet to manage your DEX</p>
            </div>

            <div className="mb-3 flex w-full items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={open}
                  aria-label="Selected network: Arbitrum One"
                  title="Arbitrum One"
                  className="flex h-10 w-[68px] items-center justify-center gap-1.5 rounded-3xl border border-[var(--line-subtle)] bg-transparent px-3 text-[var(--fg-primary)] transition-colors hover:border-[var(--line-strong)] hover:bg-[rgba(255,255,255,0.06)]"
                >
                  <Arb />
                  <ChevronDown className="h-4 w-4 shrink-0" />
                </button>
              </div>
              <button
                type="button"
                onClick={open}
                data-testid="connect-primary"
                className="inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-[24px] bg-[var(--bg-primary)] px-5 pb-px text-[16px] font-medium text-[#0b0a10] transition-opacity hover:opacity-90"
              >
                <Wallet className="h-5 w-5" />
                <span>Connect wallet</span>
              </button>
            </div>

            <div className="my-4 flex items-center gap-4 sm:my-7">
              <div className="h-px flex-1 bg-[var(--line-subtle)]" />
              <span className="text-xs font-medium lowercase text-[var(--fg-placeholder)]">or</span>
              <div className="h-px flex-1 bg-[var(--line-subtle)]" />
            </div>

            <button
              type="button"
              onClick={open}
              data-testid="connect-api-keys"
              className="inline-flex h-10 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-[24px] bg-[var(--bg-secondary)] px-5 pb-px text-[16px] font-medium text-[var(--fg-base)] transition-opacity hover:opacity-90"
            >
              <Key className="h-4 w-4" />
              Login with keys
            </button>

            <p className="mt-4 text-left text-xs font-medium leading-relaxed text-[var(--fg-placeholder)]">
              By connecting a wallet or logging in with API keys, you agree to Orderly Network&apos;s{" "}
              <a href="https://orderly.network/docs/introduction/orderly-one/supplemental-terms-for-dexes" target="_blank" rel="noopener noreferrer" className="text-[var(--fg-brand)] hover:underline">Terms of Service</a>{" "}
              and consent to its{" "}
              <a href="https://orderly.network/docs/introduction/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[var(--fg-brand)] hover:underline">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
