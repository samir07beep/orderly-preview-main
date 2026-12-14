import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Crown, ExternalLink, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { fmtUsd, fmtInt, DASH } from "@/lib/format";
import { useStats } from "@/hooks/useStats";
import { useDemoWallet } from "@/components/site/DemoWallet";
import { ext } from "@/lib/links";
import { Updated } from "@/components/site/Updated";
import { LanguagePicker } from "@/components/site/LanguagePicker";
import { DexLogo, dexName, PERIODS, SORTS, periodLabel, Segmented, Skeleton } from "@/components/board/shared";
import { SocialIcons } from "@/components/board/Socials";

const usd = (v) => (typeof v === "number" && v < 0 ? `-${fmtUsd(-v)}` : fmtUsd(v));

const StatCard = ({ label, value, detail, testid }) => (
  <div data-testid={testid} className="rounded-2xl border border-white/10 bg-[#130e1d] p-4 sm:p-5">
    <p className="text-[12px] text-white/60">{label}</p>
    <p className="mt-2 flex flex-wrap items-baseline gap-2">
      <span className="font-display text-[26px] font-bold sm:text-[32px]">{value}</span>
      <span className="text-[12px] text-[#1DF6B5]">{detail}</span>
    </p>
  </div>
);

const TokenCell = ({ t }) =>
  t ? (
    <span className="flex items-center gap-2">
      {t.image_url && <img src={t.image_url} alt="" className="h-6 w-6 rounded-full" />}
      <span className="leading-tight"><span className="block text-[12px] font-semibold">{t.symbol || DASH}</span><span className="block text-[11px] text-white/50">{t.name}</span></span>
    </span>
  ) : <span className="text-white/40">{DASH}</span>;

const Podium = ({ rows, period, open }) => (
  <div className="mb-8 grid gap-4 md:grid-cols-3" data-testid="board-podium">
    {rows.map((d, i) => (
      <div key={d.broker_id || `anon-${i}`} role="link" tabIndex={0} onClick={() => open(d)} onKeyDown={(e) => e.key === "Enter" && open(d)} data-testid={`board-podium-${i + 1}`} className="flex cursor-pointer flex-col rounded-2xl border border-white/10 bg-[#130e1d] p-5 text-left transition-colors hover:border-[#6700ce]">
        <span className="relative w-fit"><DexLogo dex={d} size={52} /><Crown className="absolute -bottom-1 -right-2 h-5 w-5 rounded-full bg-[#1f1530] p-0.5 text-[#f5b83d]" /></span>
        <span className="mt-4 font-display text-[17px] font-semibold">{dexName(d)}</span>
        <span className="mt-2 line-clamp-2 min-h-[38px] text-[12px] text-white/55">{d.description || "No description provided."}</span>
        <span className="mt-4 grid grid-cols-2 gap-3 border-b border-white/10 pb-4">
          <span><span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-white/45">{periodLabel(period)} volume</span><span className="mt-1 block font-semibold">{usd(d.total_volume)}</span></span>
          <span><span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-white/45">Builder revenue</span><span className="mt-1 block font-semibold text-[#1DF6B5]">{usd(d.total_broker_fee)}</span></span>
        </span>
        <span className="mt-4 flex items-center justify-between gap-2"><TokenCell t={d.token} /><SocialIcons dex={d} testid={`board-podium-${i + 1}-link`} /></span>
      </div>
    ))}
  </div>
);

const Row = ({ d, rank, period, open }) => (
  <tr onClick={() => open(d)} data-testid={`board-row-${rank}`} className={`${d.is_anonymous ? "" : "cursor-pointer "}border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03]`}>
    <td className="px-4 py-4 font-semibold">#{rank}</td>
    <td className="px-4 py-4">
      <span className="flex items-center gap-3">
        <DexLogo dex={d} size={30} testid={`board-row-${rank}-logo`} />
        <span className="min-w-0"><span className="block font-medium" data-testid={`board-row-${rank}-name`}>{dexName(d)}</span><span className="block max-w-[260px] truncate text-[12px] text-white/50">{d.description || DASH}</span></span>
      </span>
    </td>
    <td className="px-4 py-4"><TokenCell t={d.token} /></td>
    <td className="px-4 py-4 text-right font-semibold" data-testid={`board-row-${rank}-volume`}>{usd(d.total_volume)}</td>
    <td className="px-4 py-4 text-right font-semibold text-[#1DF6B5]" data-testid={`board-row-${rank}-revenue`}>{usd(d.total_broker_fee)}</td>
    <td className={`px-4 py-4 text-right ${d.total_pnl < 0 ? "text-[#FF6390]" : "text-white/70"}`}>{usd(d.total_pnl)}</td>
    <td className="px-4 py-4 text-right text-white/60">{usd(d.total_fee)}</td>
    <td className="px-4 py-4 text-right" onClick={(e) => e.stopPropagation()}>
      {d.dex_url ? (
        <a href={d.dex_url} {...ext(d.dex_url)} data-testid={`board-row-${rank}-open`} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 px-3 py-1.5 text-[12px] hover:border-[#9c75ff]">Open DEX <ExternalLink className="h-3 w-3" /></a>
      ) : <span className="text-white/40">{DASH}</span>}
    </td>
  </tr>
);

export default function Board() {
  const [params, setParams] = useSearchParams();
  const wallet = useDemoWallet();
  const sort = SORTS.some(([k]) => k === params.get("sort")) ? params.get("sort") : "volume";
  const period = PERIODS.some(([k]) => k === params.get("period")) ? params.get("period") : "30d";
  const page = Math.min(200, Math.max(1, Math.floor(Number(params.get("page"))) || 1));
  const [res, setRes] = useState(null);
  const [err, setErr] = useState(false);
  const [stats, setStats] = useState(null);
  const [tick, setTick] = useState(0);
  const { data: site } = useStats();
  const nav = useNavigate();

  const set = (k, v) => setParams((p) => { const n = new URLSearchParams(p); n.set(k, v); if (k !== "page") n.delete("page"); return n; });
  const open = useCallback((d) => d.broker_id && !d.is_anonymous && nav(`/board/${d.broker_id}?period=${period}`), [nav, period]);

  useEffect(() => {
    let alive = true;
    setRes(null); setErr(false);
    api.get("/board/leaderboard", { params: { sort, period, offset: (page - 1) * 20 }, timeout: 30000 })
      .then((r) => alive && setRes(r.data)).catch(() => alive && setErr(true));
    return () => { alive = false; };
  }, [sort, period, page, tick]);

  useEffect(() => {
    let alive = true;
    api.get("/board/stats", { params: { period }, timeout: 30000 }).then((r) => alive && setStats(r.data)).catch(() => alive && setStats(false));
    return () => { alive = false; };
  }, [period, tick]);

  const total = res?.total || 0;
  const pages = Math.max(1, Math.ceil(total / 20));
  const [lastPages, setLastPages] = useState(1);
  useEffect(() => { if (res) setLastPages(pages); }, [res, pages]);
  useEffect(() => { if (res && page > pages) set("page", pages); }, [res, page, pages]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = res?.items || [];
  const pl = periodLabel(period);
  const newLabel = (n) => (stats ? `+${fmtInt(n)} new (${pl})` : "Stats unavailable");

  return (
    <div data-testid="board-page" className="container-o py-12 md:py-16">
      <section className="max-w-[820px]">
        <h1 data-testid="board-hero-title" className="rise font-display text-[40px] font-bold leading-[1.05] tracking-[-0.02em] md:text-[60px]">Explore DEXs built on Orderly</h1>
        <div className="mt-3 flex items-center gap-3"><Updated at={res?.updated_at} stale={res?.source === "cached"} testid="board-updated" /><LanguagePicker testid="board-lang" /></div>
        <p className="mt-5 max-w-[560px] text-[16px] leading-[1.55] text-white/65">Discover top-performing ecosystem platforms ranked by live volume and builder revenue. Instantly compare multi-period performance, token details, and official socials from a single list.</p>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button type="button" onClick={wallet} data-testid="board-launch-dex" className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-display font-semibold">Launch your DEX <ArrowRight className="h-4 w-4" /></button>
          <span className="text-[12px] text-white/50">Build your DEX, create your broker ID, and appear alongside the ecosystem's active DEXs.</span>
        </div>
      </section>

      <section className="mb-8 mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4" data-testid="board-stats">
        {stats === null ? [0, 1].map((i) => <div key={i} className="rounded-2xl border border-white/10 bg-[#130e1d] p-5"><Skeleton className="mb-3 h-3 w-24" /><Skeleton className="h-8 w-28" /></div>) : (
          <>
            <StatCard testid="board-stat-total" label="Total DEXs" value={stats ? fmtInt(stats.total.allTime) : DASH} detail={newLabel(stats?.total?.new)} />
            <StatCard testid="board-stat-builders" label="Live builders" value={fmtInt(site?.live_builders)} detail={newLabel(stats?.graduated?.new)} />
          </>
        )}
      </section>

      {page === 1 && rows.length >= 3 && <Podium rows={rows.slice(0, 3)} period={period} open={open} />}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented options={SORTS} value={sort} onChange={(v) => set("sort", v)} testid="board-sort" label="Leaderboard sort" />
          <button type="button" onClick={() => setTick((t) => t + 1)} data-testid="board-refresh" className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-2 text-[12px] text-white/70 hover:text-white"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
        </div>
        <Segmented options={PERIODS} value={period} onChange={(v) => set("period", v)} testid="board-period" label="Leaderboard period" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f0b18]">
        {err ? (
          <p data-testid="board-error" className="px-6 py-16 text-center text-white/60">Leaderboard unavailable, please try again</p>
        ) : (
          <div className="no-scrollbar relative overflow-x-auto" data-testid="board-table-wrap">
            <table className="w-full min-w-[980px] text-left text-[13px]" data-testid="board-table">
              <thead className="border-b border-white/10 text-[12px] text-white/55">
                <tr><th className="px-4 py-3 font-medium">Rank</th><th className="px-4 py-3 font-medium">DEX</th><th className="px-4 py-3 font-medium">Token</th><th className="px-4 py-3 text-right font-medium">{pl} volume</th><th className="px-4 py-3 text-right font-medium">Builder revenue</th><th className="px-4 py-3 text-right font-medium">PnL</th><th className="px-4 py-3 text-right font-medium">Total fee</th><th className="px-4 py-3"><span className="sr-only">Open DEX</span></th></tr>
              </thead>
              <tbody>
                {res === null
                  ? Array.from({ length: 8 }, (_, i) => (
                      <tr key={i} data-testid="board-skeleton-row" className="border-b border-white/5"><td className="px-4 py-5" colSpan={8}><Skeleton className="h-5 w-full" /></td></tr>
                    ))
                  : rows.map((d, i) => <Row key={d.broker_id || `anon-${i}`} d={d} rank={(page - 1) * 20 + i + 1} period={period} open={open} />)}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(res || err) && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-white/60" data-testid="board-pagination">
          <span data-testid="board-pagination-range">{err ? `Page ${page}` : total ? `${(page - 1) * 20 + 1}-${Math.min(page * 20, total)} of ${total}` : "No records"} · 20 / page{res?.source === "cached" ? " · cached" : ""}</span>
          <span className="flex items-center gap-2">
            <button type="button" disabled={page <= 1} onClick={() => set("page", page - 1)} data-testid="board-prev" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
            <span data-testid="board-page-indicator">{page} / {res ? pages : lastPages}</span>
            <button type="button" disabled={page >= (res ? pages : lastPages)} onClick={() => set("page", page + 1)} data-testid="board-next" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
          </span>
        </div>
      )}
    </div>
  );
}
