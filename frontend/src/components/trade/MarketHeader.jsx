import { useEffect, useState } from "react";
import { fmtUsd } from "@/lib/format";
import { MarketSelector } from "@/components/trade/Markets";

const pad = (n) => String(n).padStart(2, "0");
const countdown = (ms) => {
  if (!ms) return "—";
  const s = Math.max(0, Math.floor((ms - Date.now()) / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};

const Item = ({ label, children, testid }) => (
  <div className="shrink-0" data-testid={testid}>
    <p className="text-[11px] text-white/45 underline decoration-dotted decoration-white/20 underline-offset-2">{label}</p>
    <p className="mt-0.5 text-[12px] text-white/90">{children}</p>
  </div>
);

export const MarketHeader = ({ markets, symbol, market, live, precision, onPick, error }) => {
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick((t) => t + 1), 1000); return () => clearInterval(id); }, []);
  const display = market?.display || symbol.split("_")[1];
  const mark = live.mark ?? market?.mark_price;
  const t = live.ticker;
  const open = t?.open ?? market?.open_24h;
  const last = t?.close ?? market?.close_24h;
  const chg = open && last ? last - open : null;
  const pct = chg !== null ? (chg / open) * 100 : null;
  const oi = live.oi ?? market?.open_interest;
  const fr = live.funding ?? market?.est_funding_rate;
  const nextTs = live.fundingTs ?? market?.next_funding_time;
  const f = (v) => (typeof v === "number" ? v.toLocaleString("en-US", { minimumFractionDigits: precision, maximumFractionDigits: precision }) : "—");
  const up = (pct ?? 0) >= 0;
  return (
    <div className="flex items-center gap-4 rounded-lg bg-[#14121c] px-3 py-2" data-testid="market-header">
      <MarketSelector markets={markets} symbol={symbol} display={display} onPick={onPick} />
      <span className={`shrink-0 font-mono text-[16px] font-semibold ${up ? "text-[#00b49e]" : "text-[#ff447a]"}`} data-testid="header-last-price">{f(last ?? mark)}</span>
      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-6 overflow-x-auto">
        <Item label="24h%" testid="header-change"><span className={up ? "text-[#00b49e]" : "text-[#ff447a]"}>{chg !== null ? `${chg >= 0 ? "+" : ""}${f(chg)}/${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%` : "—"}</span></Item>
        <Item label="Mark" testid="header-mark"><span data-testid="header-mark-value" data-value={mark ?? ""}>{f(mark)}</span></Item>
        <Item label="Index" testid="header-index">{f(market?.index_price)}</Item>
        <Item label="24h volume" testid="header-volume">{fmtUsd(t?.amount ?? market?.amount_24h).replace("$", "")}</Item>
        <Item label="Est. funding rate" testid="header-funding">{typeof fr === "number" ? <><span className={fr >= 0 ? "text-[#f5b83d]" : "text-[#ff447a]"}>{(fr * 100).toFixed(4)}%</span> <span className="text-white/45">in</span> <span data-testid="header-funding-countdown">{countdown(nextTs)}</span></> : "—"}</Item>
        <Item label="Open interest" testid="header-oi">{typeof oi === "number" && mark ? `${fmtUsd(oi * mark).replace("$", "")} USDC` : "—"}</Item>
      </div>
      {error && <span className="shrink-0 rounded bg-[#ff447a]/15 px-2 py-1 text-[11px] text-[#ff447a]" data-testid="market-data-error">Market data unavailable, retrying…</span>}
    </div>
  );
};
