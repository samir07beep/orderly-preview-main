import { useMemo } from "react";
import { useMarkets } from "@/hooks/useMarkets";

const SYMBOLS = ["BTC", "ETH", "SOL", "XAU", "NAS100", "DOGE", "XAG", "ZEC", "HYPE", "FET", "ARB", "NVDA", "SPX500", "MU", "COIN", "EWY", "TSLA", "XRP", "MRVL", "DELL", "LITE", "GOOGL", "SPY", "USELESS"];

export const fmtTickerPrice = (v) => {
  const d = v >= 1000 ? 2 : v >= 1 ? 3 : 4;
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
};

export const fmtTickerChange = (v) => `${v >= 0 ? "+" : "\u2212"}${Math.abs(v).toFixed(2)}%`;

export const PerpTicker = () => {
  const { rows, loading } = useMarkets();

  const items = useMemo(() => {
    const byBase = {};
    rows.forEach((r) => {
      const base = r.symbol.split("_")[1];
      if (!byBase[base] || r.symbol === `PERP_${base}_USDC`) byBase[base] = r;
    });
    let list = SYMBOLS.map((s) => byBase[s]).filter(Boolean);
    if (list.length < 8) list = [...rows].sort((a, b) => (b.volume_24h || 0) - (a.volume_24h || 0)).slice(0, 24);
    return list.filter((r) => r.mark_price != null && r.change_24h != null);
  }, [rows]);

  return (
    <div data-testid="perp-ticker" className="border-y border-white/[0.12]">
      <div className="relative overflow-hidden py-3">
        {loading && !items.length ? (
          <div className="flex gap-12 px-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="skeleton-o h-3 w-[160px] shrink-0" />
            ))}
          </div>
        ) : (
          <div className="marquee-x" style={{ "--dur": "90s", animationDirection: "reverse" }}>
            {[...items, ...items].map((r, i) => (
              <span
                key={i}
                data-testid={i < items.length ? `perp-ticker-item-${r.symbol.split("_")[1]}` : undefined}
                className="inline-flex shrink-0 items-center gap-2 font-mono text-[13px]"
              >
                <span className="text-white/50">{r.display}-PERP</span>
                <span className="text-white" data-testid={i < items.length ? "perp-ticker-price" : undefined}>{fmtTickerPrice(r.mark_price)}</span>
                <span
                  className={`text-[12px] ${r.change_24h >= 0 ? "text-[#1DF6B5]" : "text-[#FF6390]"}`}
                  data-testid={i < items.length ? "perp-ticker-change" : undefined}
                >
                  {fmtTickerChange(r.change_24h)}
                </span>
                <span className="mx-3 text-white/25">•</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
