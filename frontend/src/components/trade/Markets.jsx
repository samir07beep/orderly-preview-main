import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, Star } from "lucide-react";
import { fmtUsd } from "@/lib/format";
import { api } from "@/lib/api";
import { useFavourites, useStored } from "@/hooks/useTradePrefs";

export const SymbolIcon = ({ base, size = 18 }) => {
  const [err, setErr] = useState(false);
  if (err) return <span className="flex shrink-0 items-center justify-center rounded-full bg-[#6700ce] text-[9px] font-bold" style={{ width: size, height: size }}>{base[0]}</span>;
  return <img src={`https://oss.orderly.network/static/symbol_logo/${base}.png`} alt="" onError={() => setErr(true)} className="shrink-0 rounded-full" style={{ width: size, height: size }} />;
};

const baseOf = (s) => s.split("_")[1];
const fmtP = (v) => (typeof v !== "number" ? "—" : v >= 1000 ? v.toLocaleString("en-US", { maximumFractionDigits: 1 }) : v >= 1 ? v.toFixed(3) : v.toPrecision(4));

const TABS = [["fav", "Favourites"], ["all", "All"], ["crypto", "Crypto"], ["tradfi", "TradFi"], ["community", "Community listed"], ["new", "New listings"]];
let catCache = null;
const useCategories = () => {
  const [c, setC] = useState(catCache);
  useEffect(() => { if (!catCache) api.get("/trade/categories").then((r) => { catCache = r.data.symbols; setC(catCache); }).catch(() => {}); }, []);
  return c;
};
const inTab = (tab, m, c, fav) => {
  const x = c?.[m.symbol] || {};
  if (tab === "fav") return fav.includes(m.symbol);
  if (tab === "crypto") return !x.community && !x.tradfi;
  if (tab === "tradfi") return !!x.tradfi;
  if (tab === "community") return !!x.community;
  if (tab === "new") return !!x.new;
  return true;
};

export const MarketList = ({ markets, current, onPick, testid = "market-list", autoFocus }) => {
  const [q, setQ] = useState("");
  const [tab, setTab] = useStored("orderly.trade.marketTab", "all");
  const { fav, toggle } = useFavourites();
  const cats = useCategories();
  const rows = useMemo(() => {
    const v = q.trim().toUpperCase();
    return (markets || []).filter((m) => inTab(tab, m, cats, fav) && (!v || m.symbol.includes(v) || m.display.toUpperCase().includes(v))).sort((a, b) => (b.volume_24h || 0) - (a.volume_24h || 0));
  }, [markets, q, tab, cats, fav]);
  return (
    <div className="flex h-full min-h-0 flex-col" data-testid={testid}>
      <div className="relative px-3 py-2">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
        <input autoFocus={autoFocus} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search market" data-testid={`${testid}-search`} className="w-full rounded-md bg-white/[0.06] py-1.5 pl-8 pr-2 text-[13px] text-white outline-none placeholder:text-white/35 focus:ring-1 focus:ring-[#6700ce]" />
      </div>
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-3 pb-2 text-[12px]" data-testid={`${testid}-tabs`}>
        {TABS.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k} data-testid={`${testid}-tab-${k}`} className={`shrink-0 border-b-2 pb-1 ${tab === k ? "border-[#9c75ff] text-white" : "border-transparent text-white/50 hover:text-white"}`}>{l}</button>)}
      </div>
      <div className="grid grid-cols-[1.2fr_1fr_1fr] px-3 pb-1 text-[11px] text-white/45"><span>Symbol</span><span className="text-right">24h Vol</span><span className="text-right">Last / 24h %</span></div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {!markets ? <p className="px-3 py-6 text-center text-[12px] text-white/40">Loading markets…</p>
          : !rows.length ? <p className="px-3 py-6 text-center text-[12px] text-white/40" data-testid={`${testid}-empty`}>{tab === "fav" && !q ? "No favourites yet" : "No results"}</p>
          : rows.map((m) => {
            const on = fav.includes(m.symbol);
            return (
              <div key={m.symbol} role="button" tabIndex={0} onClick={() => onPick(m.symbol)} onKeyDown={(e) => e.key === "Enter" && onPick(m.symbol)} data-testid={`${testid}-item-${m.symbol}`} className={`grid w-full cursor-pointer grid-cols-[1.2fr_1fr_1fr] items-center px-3 py-2 text-left text-[12px] hover:bg-white/[0.04] ${m.symbol === current ? "bg-white/[0.05]" : ""}`}>
                <span className="flex min-w-0 items-center gap-2 font-semibold">
                  <button type="button" aria-label={on ? "Remove from favourites" : "Add to favourites"} aria-pressed={on} onClick={(e) => { e.stopPropagation(); toggle(m.symbol); }} data-testid={`${testid}-star-${m.symbol}`} className="shrink-0"><Star className={`h-3 w-3 ${on ? "fill-[#f5b83d] text-[#f5b83d]" : "text-white/25 hover:text-white/60"}`} /></button>
                  <SymbolIcon base={baseOf(m.symbol)} /><span className="truncate">{m.display}</span>
                </span>
                <span className="text-right text-white/70">{fmtUsd(m.volume_24h)}</span>
                <span className="text-right"><span className="block">{fmtP(m.mark_price)}</span><span className={`block ${m.change_24h < 0 ? "text-[#ff447a]" : "text-[#00b49e]"}`}>{typeof m.change_24h === "number" ? `${m.change_24h.toFixed(2)}%` : "—"}</span></span>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export const MarketSelector = ({ markets, symbol, display, onPick }) => {
  const [open, setOpen] = useState(false);
  const { fav, toggle } = useFavourites();
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const k = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <span className="flex items-center">
      <button type="button" onClick={() => toggle(symbol)} aria-pressed={fav.includes(symbol)} aria-label="Toggle favourite" data-testid="market-selector-star" className="rounded p-1 hover:bg-white/[0.05]"><Star className={`h-3.5 w-3.5 ${fav.includes(symbol) ? "fill-[#f5b83d] text-[#f5b83d]" : "text-white/40"}`} /></button>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} data-testid="market-selector" className="flex items-center gap-2 rounded-md px-2 py-1.5 font-semibold hover:bg-white/[0.05]">
        <SymbolIcon base={baseOf(symbol)} size={20} /><span data-testid="market-selector-label">{display}</span><ChevronDown className="h-4 w-4 text-white/50" />
      </button>
      </span>
      {open && (
        <div className="absolute left-0 top-full z-40 mt-1 h-[420px] w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-lg border border-white/10 bg-[#1a1724] shadow-2xl" data-testid="market-selector-panel">
          <MarketList markets={markets} current={symbol} autoFocus testid="market-selector-list" onPick={(s) => { setOpen(false); onPick(s); }} />
        </div>
      )}
    </div>
  );
};
