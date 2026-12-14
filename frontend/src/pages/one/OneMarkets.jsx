import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, Search, X } from "lucide-react";
import { api } from "@/lib/api";
import { fmtFunding, fmtPct, fmtPrice, fmtUsd } from "@/lib/format";
import { useDemoWallet } from "@/components/site/DemoWallet";
import { Eyebrow, PrimaryBtn, ghost } from "@/components/one/Bits";

const COLS = [["last_price", "Last price"], ["change_24h", "24h change"], ["volume_24h", "24h volume"], ["open_interest_usd", "Open interest"], ["funding_rate", "Est. funding"]];
const FILTERS = [["all", "All markets"], ["standard", "Standard"], ["community", "Community listed"]];
const REFRESH = 30;

const useOneMarkets = () => {
  const [s, set] = useState({ data: null, error: false });
  useEffect(() => {
    let alive = true;
    const load = () => api.get("/one/markets", { timeout: 20000 }).then((r) => alive && set({ data: r.data, error: false })).catch(() => alive && set((p) => ({ ...p, error: true })));
    load();
    const id = setInterval(load, REFRESH * 1000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  return s;
};

const Logo = ({ m }) => {
  const [bad, setBad] = useState(false);
  return bad ? <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold">{m.base[0]}</span>
    : <img src={m.logo_url} alt="" onError={() => setBad(true)} className="h-7 w-7 shrink-0 rounded-full" />;
};

const Row = ({ m, onOpen }) => (
  <tr onClick={() => onOpen(m.symbol)} data-testid={`one-market-row-${m.symbol}`} className="cursor-pointer border-t border-white/[0.06] transition-colors hover:bg-white/[0.04]">
    <td className="px-4 py-3">
      <div className="flex items-center gap-3">
        <Logo m={m} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{m.display}</span>{m.community && <span className="rounded-md bg-[#6700ce]/30 px-1.5 py-0.5 text-[10px] font-semibold text-[#c9b2ff]" data-testid="one-market-community-badge">Community listed</span>}</div>
          <p className="text-[11px] text-white/40">{m.community ? `Builder: ${m.builder_name || m.broker_id}` : m.symbol}</p>
        </div>
      </div>
    </td>
    <td className="px-4 py-3 text-right font-mono">{fmtPrice(m.last_price)}</td>
    <td className={`px-4 py-3 text-right font-mono ${m.change_24h > 0 ? "text-[#1DF6B5]" : m.change_24h < 0 ? "text-[#ff5c8a]" : "text-white/50"}`}>{fmtPct(m.change_24h)}</td>
    <td className="px-4 py-3 text-right font-mono">{fmtUsd(m.volume_24h)}</td>
    <td className="px-4 py-3 text-right font-mono">{fmtUsd(m.open_interest_usd)}</td>
    <td className="px-4 py-3 text-right font-mono">{fmtFunding(m.funding_rate)}</td>
  </tr>
);

const Table = ({ rows, sort, setSort, onOpen }) => (
  <div className="overflow-x-auto rounded-2xl border border-white/[0.08]" data-testid="one-markets-table">
    <table className="w-full min-w-[760px] text-[13px]">
      <thead className="bg-white/[0.03] text-[12px] text-white/50">
        <tr>
          <th className="px-4 py-3 text-left font-medium">Market</th>
          {COLS.map(([k, l]) => (
            <th key={k} className="px-4 py-3 text-right font-medium">
              <button type="button" data-testid={`one-sort-${k}`} onClick={() => setSort((s) => ({ key: k, dir: s.key === k && s.dir === "desc" ? "asc" : "desc" }))} className="inline-flex items-center gap-1 hover:text-white">
                {l}{sort.key === k && (sort.dir === "desc" ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{rows.map((m) => <Row key={m.symbol} m={m} onOpen={onOpen} />)}</tbody>
    </table>
  </div>
);

export default function OneMarkets() {
  const { data, error } = useOneMarkets();
  const wallet = useDemoWallet();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState({ key: "volume_24h", dir: "desc" });
  const all = useMemo(() => data?.rows || [], [data]);
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    const f = all.filter((m) => (filter === "all" || (filter === "community") === m.community)
      && (!n || [m.base, m.display, m.symbol, m.builder_name || "", m.broker_id || ""].some((v) => v.toLowerCase().includes(n))));
    const d = sort.dir === "desc" ? -1 : 1;
    return [...f].sort((a, b) => ((a[sort.key] ?? -Infinity) - (b[sort.key] ?? -Infinity)) * d);
  }, [all, q, filter, sort]);
  const counts = { all: all.length, community: all.filter((m) => m.community).length, standard: all.filter((m) => !m.community).length };
  return (
    <div className="container-o py-14 md:py-20" data-testid="one-markets-page">
      <Eyebrow>Perpetual markets</Eyebrow>
      <h1 className="rise mt-5 max-w-[820px] font-display text-[38px] font-bold leading-tight md:text-[56px]">Explore every perpetual market on Orderly</h1>
      <p className="mt-4 max-w-[640px] text-white/60">Live public futures data straight from Orderly: the core markets plus the Community Listed markets that builders launched through Perp Anything.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href="#live-markets" data-testid="one-view-markets" className="rounded-full bg-[#6700ce] px-6 py-3 font-display text-[15px] font-semibold hover:bg-[#7c1ff0]">View markets</a>
        <Link to="/one/permissionless-listing" data-testid="one-explore-perp-anything" className={ghost}>Explore Perp Anything</Link>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4" data-testid="one-markets-stats">
        {[["Markets", counts.all, "one-markets-total"], ["Community listed", counts.community, "one-markets-community-count"], ["24h volume", fmtUsd(data?.volume_24h), "one-markets-volume"], ["Open interest", fmtUsd(data?.open_interest_usd), "one-markets-oi"]].map(([l, v, id]) => (
          <div key={l} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5"><p className="text-[12px] text-white/45">{l}</p><p className="mt-1 font-display text-[24px] font-semibold" data-testid={id}>{data ? v : "—"}</p></div>
        ))}
      </div>
      <section id="live-markets" className="mt-14 scroll-mt-24" data-testid="one-live-markets">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="font-display text-[24px] font-semibold">Live market information</h2><p className="text-[13px] text-white/45">{error && data ? "Showing last known data" : `Auto-updates every ${REFRESH}s`}</p></div>
          <div className="relative w-full sm:w-[320px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search BTC, NATGAS, or Builder name" data-testid="one-markets-search" className="w-full rounded-full border border-white/15 bg-white/[0.03] py-2.5 pl-9 pr-9 text-[14px] outline-none focus:border-[#9c75ff]" />
            {q && <button type="button" onClick={() => setQ("")} data-testid="one-markets-search-clear" aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50"><X className="h-4 w-4" /></button>}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2" data-testid="one-markets-filter">
          {FILTERS.map(([k, l]) => <button key={k} type="button" onClick={() => setFilter(k)} data-testid={`one-filter-${k}`} className={`rounded-full px-4 py-1.5 text-[13px] transition-colors ${filter === k ? "bg-white text-black" : "border border-white/15 text-white/70 hover:text-white"}`}>{l} ({counts[k]})</button>)}
        </div>
        <div className="mt-5">
          {!data ? (error ? <p className="py-16 text-center text-white/50" data-testid="one-markets-error">Failed to load market info.</p> : <div className="h-[420px] animate-pulse rounded-2xl bg-white/[0.04]" />)
            : rows.length ? <Table rows={rows} sort={sort} setSort={setSort} onOpen={(s) => nav(`/trade/${s}`)} />
            : <div className="rounded-2xl border border-white/[0.08] py-16 text-center" data-testid="one-markets-empty"><p className="text-white/60">No markets found</p>{q && <button type="button" onClick={() => setQ("")} className="mt-3 text-[13px] text-[#9c75ff]" data-testid="one-markets-empty-clear">Clear search</button>}</div>}
        </div>
        <p className="mt-3 text-[12px] text-white/35" data-testid="one-markets-shown">{data ? `${rows.length} of ${all.length} markets` : ""}</p>
      </section>
      <section className="mt-16 rounded-3xl border border-[#9c75ff]/30 bg-gradient-to-br from-[#6700ce]/25 to-transparent p-8 md:p-12" data-testid="one-list-market">
        <h2 className="font-display text-[28px] font-bold md:text-[36px]">List a market from a price feed</h2>
        <p className="mt-3 max-w-[620px] text-white/60">Got a reliable price feed and the Insurance Fund deposit? Configure the market yourself. Nobody has to approve it first.</p>
        <ul className="mt-5 flex flex-wrap gap-2 text-[13px]">{["No manual listing queue", "Custom oracle support", "Isolated margin"].map((t) => <li key={t} className="rounded-full border border-white/15 px-3 py-1 text-white/75">{t}</li>)}</ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <PrimaryBtn onClick={wallet} testid="one-launch-market">Launch market</PrimaryBtn>
          <Link to="/one/permissionless-listing" data-testid="one-learn-listing" className={ghost}>Learn how it works</Link>
        </div>
      </section>
    </div>
  );
}
