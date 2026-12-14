import { LogoCircle } from "@/components/site/LogoCircle";

export const PERIODS = [
  ["today", "Today"],
  ["daily", "Yesterday"],
  ["weekly", "7D"],
  ["30d", "30D"],
  ["90d", "90D"],
];
export const SORTS = [
  ["volume", "Sort by volume"],
  ["fee", "Sort by fee"],
  ["pnl", "Sort by PnL"],
];
export const periodLabel = (p) => (PERIODS.find(([k]) => k === p) || [p, p])[1];

const initials = (n) => (n || "?").replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";

export const dexName = (d) => (d.is_anonymous ? "Stealth DEX" : d.name || "Unnamed DEX");

export const DexLogo = ({ dex, size = 32, testid }) => (
  <LogoCircle
    key={dex.logo_url || dex.broker_id}
    src={dex.logo_url ? `${process.env.REACT_APP_BACKEND_URL}${dex.logo_url}` : null}
    initials={initials(dexName(dex))}
    color="#6700ce"
    name={dexName(dex)}
    size={size}
    testid={testid}
  />
);

export const Segmented = ({ options, value, onChange, testid, label }) => (
  <div role="tablist" aria-label={label} data-testid={testid} className="no-scrollbar flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-[#130e1d] p-1">
    {options.map(([k, l]) => (
      <button
        key={k}
        type="button"
        role="tab"
        aria-selected={value === k}
        onClick={() => onChange(k)}
        data-testid={`${testid}-${k}`}
        className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] transition-colors ${value === k ? "bg-[#6700ce] text-white" : "text-white/60 hover:text-white"}`}
      >
        {l}
        {k === "today" && <span className="h-1.5 w-1.5 rounded-full bg-[#1DF6B5]" aria-label="Live" />}
      </button>
    ))}
  </div>
);

export const Skeleton = ({ className = "" }) => <span className={`block animate-pulse rounded bg-white/10 ${className}`} />;
