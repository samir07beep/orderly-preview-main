import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { fmtFunding, fmtPct, fmtPrice, fmtUsd } from "@/lib/format";

const COLS = [
  { key: "symbol", label: "Market", align: "left" },
  { key: "mark_price", label: "Mark Price" },
  { key: "change_24h", label: "24h Change" },
  { key: "volume_24h", label: "24h Volume" },
  { key: "open_interest_usd", label: "Open Interest" },
  { key: "funding_rate", label: "Funding (est.)" },
];

const SortIcon = ({ active, dir }) =>
  !active ? <ArrowUpDown className="h-3.5 w-3.5 opacity-40" /> : dir === "desc" ? <ArrowDown className="h-3.5 w-3.5" /> : <ArrowUp className="h-3.5 w-3.5" />;

const SkeletonRows = () =>
  Array.from({ length: 8 }).map((_, i) => (
    <tr key={i} data-testid="markets-skeleton-row" className="border-t border-white/[0.05]">
      {COLS.map((c) => (
        <td key={c.key} className="px-4 py-4"><span className="skeleton-o block h-4 w-full" /></td>
      ))}
    </tr>
  ));

const signCls = (v) => (v > 0 ? "text-[#44ded3]" : v < 0 ? "text-[#ff6b8b]" : "text-white/70");

export const MarketsTable = ({ rows, loading }) => {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ key: null, dir: "desc" });

  const onSort = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === "desc" ? "asc" : "desc" } : { key, dir: key === "symbol" ? "asc" : "desc" }));

  const view = useMemo(() => {
    const needle = q.trim().toUpperCase();
    const out = rows.filter((r) => !needle || r.symbol.toUpperCase().includes(needle) || r.display.toUpperCase().includes(needle));
    if (!sort.key) return out;
    const m = sort.dir === "desc" ? -1 : 1;
    return [...out].sort((a, b) => {
      const x = a[sort.key], y = b[sort.key];
      if (x == null) return 1;
      if (y == null) return -1;
      return (typeof x === "string" ? x.localeCompare(y) : x - y) * m;
    });
  }, [rows, q, sort]);

  return (
    <section data-testid="markets-section" className="mt-6 rounded-[24px] border border-white/[0.06] bg-[#130e1d] p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[22px] font-bold md:text-[26px]">
          Markets <span className="font-mono text-[14px] font-normal text-white/45" data-testid="markets-count">{loading ? "" : `(${view.length})`}</span>
        </h2>
        <label className="flex w-full items-center gap-2 rounded-full border border-white/10 bg-[#0d0a15] px-4 py-2.5 focus-within:border-[#9c75ff] sm:w-[300px]">
          <Search className="h-4 w-4 text-white/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search markets (e.g. BTC)"
            data-testid="markets-search-input"
            className="w-full bg-transparent text-[14px] text-white placeholder:text-white/35 focus:outline-none"
          />
        </label>
      </div>
      <div className="no-scrollbar mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] text-[14px]" data-testid="markets-table">
          <thead>
            <tr>
              {COLS.map((c) => (
                <th key={c.key} className={`px-4 pb-3 font-normal ${c.align === "left" ? "text-left" : "text-right"}`}>
                  <button
                    type="button"
                    onClick={() => onSort(c.key)}
                    data-testid={`sort-${c.key}`}
                    aria-sort={sort.key === c.key ? (sort.dir === "desc" ? "descending" : "ascending") : "none"}
                    className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors hover:text-white ${sort.key === c.key ? "text-[#9c75ff]" : "text-white/50"}`}
                  >
                    {c.label}
                    <SortIcon active={sort.key === c.key} dir={sort.dir} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && rows.length === 0 ? (
              <SkeletonRows />
            ) : view.length === 0 ? (
              <tr>
                <td colSpan={COLS.length} data-testid="markets-empty" className="px-4 py-14 text-center text-white/55">
                  {rows.length === 0 && !q.trim() ? "Live market data unavailable — please try again shortly" : "No markets found"}
                </td>
              </tr>
            ) : (
              view.map((r) => (
                <tr key={r.symbol} data-testid={`market-row-${r.symbol}`} className="border-t border-white/[0.05] transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3.5">
                    <span className="font-display text-[15px] font-semibold">{r.display}-PERP</span>
                    <span className="ml-2 font-mono text-[11px] text-white/40" data-testid="market-symbol">{r.symbol}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">{fmtPrice(r.mark_price)}</td>
                  <td className={`px-4 py-3.5 text-right font-mono tabular-nums ${signCls(r.change_24h)}`}>{fmtPct(r.change_24h)}</td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums" data-testid="market-volume">{fmtUsd(r.volume_24h)}</td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">{fmtUsd(r.open_interest_usd)}</td>
                  <td className={`px-4 py-3.5 text-right font-mono tabular-nums ${signCls(r.funding_rate)}`}>{fmtFunding(r.funding_rate)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
