import { useEffect, useState } from "react";
import { LanguagePicker } from "@/components/site/LanguagePicker";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Copy } from "lucide-react";
import { api } from "@/lib/api";
import { fmtUsd, DASH } from "@/lib/format";
import { useCopy } from "@/components/site/CopyButton";
import { DexLogo, dexName, PERIODS, periodLabel, Segmented, Skeleton } from "@/components/board/shared";
import { SocialIcons } from "@/components/board/Socials";

const usd = (v) => (typeof v === "number" && v < 0 ? `-${fmtUsd(-v)}` : fmtUsd(v));
const short = (a) => (a.length <= 14 ? a : `${a.slice(0, 6)}...${a.slice(-4)}`);

const Stat = ({ label, value, tone, testid }) => (
  <div className="rounded-2xl border border-white/10 bg-[#130e1d] p-5" data-testid={testid}>
    <p className="text-[13px] text-white/60">{label}</p>
    <p className={`mt-2 font-display text-[26px] font-bold ${tone || ""}`}>{value}</p>
  </div>
);

const TokenCard = ({ t }) => {
  const { copied, copy } = useCopy();
  return (
    <div className="mb-6 grid gap-4 rounded-2xl border border-white/10 bg-[#130e1d] p-5 sm:grid-cols-4" data-testid="dex-token-card">
      <div className="flex items-center gap-3">{t.image_url && <img src={t.image_url} alt="" className="h-9 w-9 rounded-full" />}<div><p className="text-[12px] text-white/50">DEX token</p><p className="font-semibold">{t.symbol} <span className="font-normal text-white/50">{t.name}</span></p></div></div>
      <div><p className="text-[12px] text-white/50">Token price</p><p className="font-semibold">{typeof t.price === "number" ? (t.price < 1 ? `$${t.price.toFixed(6)}` : `$${t.price.toFixed(4)}`) : DASH}</p></div>
      <div><p className="text-[12px] text-white/50">Market cap</p><p className="font-semibold">{usd(t.market_cap)}</p></div>
      <div><p className="text-[12px] text-white/50">Token address</p><button type="button" onClick={() => copy(t.address)} data-testid="dex-token-copy" aria-label="Copy token address" className="flex items-center gap-1.5 font-mono text-[13px] hover:text-[#9c75ff]">{copied ? "Copied" : short(t.address)} <Copy className="h-3.5 w-3.5" /></button></div>
    </div>
  );
};

export default function BoardDex() {
  const { brokerId } = useParams();
  const [params, setParams] = useSearchParams();
  const period = params.get("period") || "30d";
  const [res, setRes] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let alive = true;
    setErr(null);
    api.get(`/board/dex/${encodeURIComponent(brokerId)}`, { params: { period }, timeout: 30000 })
      .then((r) => alive && setRes(r.data))
      .catch((e) => alive && setErr(e.response?.status === 404 ? "DEX not found" : "Failed to load DEX detail"));
    return () => { alive = false; };
  }, [brokerId, period]);

  const d = res?.dex;
  const banner = d?.banner_url ? `${process.env.REACT_APP_BACKEND_URL}${d.banner_url}` : null;

  return (
    <div data-testid="board-dex-page" className="mx-auto w-full max-w-[1060px] px-5 py-10 md:py-14">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link to={`/board?period=${period}`} data-testid="dex-back" className="inline-flex items-center gap-2 text-[13px] text-white/60 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to leaderboard</Link>
        <LanguagePicker testid="board-dex-lang" />
      </div>
      {err ? (
        <div className="rounded-2xl border border-white/10 bg-[#130e1d] px-6 py-16 text-center" data-testid="dex-error"><p className="text-white/70">{err}</p></div>
      ) : !d ? (
        <div className="rounded-2xl border border-white/10 bg-[#130e1d] p-8"><Skeleton className="h-14 w-14" /><Skeleton className="mt-4 h-6 w-48" /><Skeleton className="mt-3 h-4 w-80 max-w-full" /></div>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#130e1d]" data-testid="dex-header">
            {banner && <img src={banner} alt="" data-testid="dex-banner" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
            <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:p-8" style={{ background: banner ? "linear-gradient(90deg, rgba(19,14,29,.92) 30%, rgba(19,14,29,.55))" : undefined }}>
              <DexLogo dex={d} size={60} testid="dex-logo" />
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-[30px] font-bold md:text-[36px]" data-testid="dex-name">{dexName(d)}</h1>
                <p className="mt-2 max-w-[640px] text-[14px] text-white/70" data-testid="dex-description">{d.is_anonymous ? "This platform is currently operating in stealth mode and has hidden its public branding." : d.description || "No description provided."}</p>
                <div className="mt-4"><SocialIcons dex={d} testid="dex-link" skip={["dex"]} /></div>
              </div>
              <Link to="/trade" data-testid="dex-trade" className="btn-primary w-fit shrink-0 rounded-full px-5 py-2.5 text-[14px] font-semibold">Trade on {dexName(d)}</Link>
            </div>
          </section>

          <div className="my-6"><Segmented options={PERIODS} value={period} onChange={(v) => setParams({ period: v })} testid="dex-period" label="Select leaderboard period" /></div>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat testid="dex-stat-volume" label={`${periodLabel(period)} volume`} value={usd(d.total_volume)} />
            <Stat testid="dex-stat-revenue" label="Builder revenue" value={usd(d.total_broker_fee)} tone="text-[#1DF6B5]" />
            <Stat testid="dex-stat-pnl" label="PnL" value={usd(d.total_pnl)} tone={d.total_pnl < 0 ? "text-[#FF6390]" : ""} />
            <Stat testid="dex-stat-fee" label="Total fee" value={usd(d.total_fee)} />
          </div>
          {d.token && <TokenCard t={d.token} />}

          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f0b18]" data-testid="dex-daily">
            <h2 className="border-b border-white/10 px-5 py-4 font-display text-[16px] font-semibold">Daily breakdown</h2>
            <div className="no-scrollbar overflow-x-auto">
              <table className="w-full min-w-[640px] text-[13px]">
                <thead className="text-[12px] text-white/55"><tr><th className="px-4 py-3 text-left font-medium">Date</th><th className="px-4 py-3 text-right font-medium">Volume</th><th className="px-4 py-3 text-right font-medium">Taker volume</th><th className="px-4 py-3 text-right font-medium">Maker volume</th><th className="px-4 py-3 text-right font-medium">Builder revenue</th></tr></thead>
                <tbody>
                  {res.daily.length ? res.daily.map((r) => (
                    <tr key={r.date} className="border-t border-white/5" data-testid={`dex-daily-${r.date}`}>
                      <td className="px-4 py-3">{r.date}</td><td className="px-4 py-3 text-right">{usd(r.perp_volume)}</td><td className="px-4 py-3 text-right text-white/60">{usd(r.perp_taker_volume)}</td><td className="px-4 py-3 text-right text-white/60">{usd(r.perp_maker_volume)}</td><td className="px-4 py-3 text-right font-semibold text-[#1DF6B5]">{usd(r.broker_fee)}</td>
                    </tr>
                  )) : <tr><td colSpan={5} className="px-4 py-10 text-center text-white/50">No records</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
