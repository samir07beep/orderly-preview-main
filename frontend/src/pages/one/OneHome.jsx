import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Globe, Shield, Zap } from "lucide-react";
import { useApi } from "@/hooks/useApi";
import { fmtUsd, fmtInt } from "@/lib/format";
import { useDemoWallet } from "@/components/site/DemoWallet";
import { Card, Eyebrow, PrimaryBtn, SectionTitle, ghost } from "@/components/one/Bits";

const STEPS = [
  ["Connect", "Hook into Orderly's shared orderbook with the SDK, or go white-label with no code at all."],
  ["Customize", "Pick your branding, chains and fee rate so the exchange looks and works the way you want."],
  ["Earn", "Every trade made through your frontend sends a share of the fees to you, starting with the first one."],
];
const FEATURES = [
  [Zap, "Launch in minutes", "Ship a branded exchange without building matching, custody or settlement yourself."],
  [Shield, "Institutional security", "Your DEX runs on Orderly Network's audited, production-proven infrastructure."],
  [BarChart3, "Deep liquidity", "Day one access to the same orderbook and market data every Orderly DEX shares."],
  [Globe, "Multi-chain support", "Serve traders on EVM chains and Solana from one builder account."],
];

const Stats = () => {
  const { data: s } = useApi("/stats");
  const items = [["Total volume", fmtUsd(s?.total_volume)], ["24h volume", fmtUsd(s?.volume_24h)], ["Live builders", fmtInt(s?.live_builders)],
    ["TVL", fmtUsd(s?.tvl)], ["Open interest", fmtUsd(s?.open_interest)], ["Chains supported", fmtInt(s?.chains)]];
  return (
    <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] md:grid-cols-6" data-testid="one-stats">
      {items.map(([l, v]) => (
        <div key={l} className="bg-[#0d0b14] p-5" data-testid={`one-stat-${l.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
          <p className="text-[12px] text-white/45">{l}</p>
          <p className="mt-1 font-display text-[20px] font-semibold md:text-[22px]">{s ? v : "—"}</p>
        </div>
      ))}
    </div>
  );
};

const Podium = () => {
  const { data } = useApi("/board/leaderboard", { period: "30d", sort: "volume" });
  const top = (data?.items || []).slice(0, 3);
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-3" data-testid="one-podium">
      {top.map((d, i) => (
        <Link key={d.broker_id || i} to={d.broker_id ? `/board/${d.broker_id}` : "/board"} data-testid={`one-podium-${i + 1}`} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 transition-colors hover:border-[#9c75ff]">
          <p className="font-mono text-[12px] text-[#9c75ff]">#{i + 1}</p>
          <div className="mt-3 flex items-center gap-3">
            {d.logo_url ? <img src={`${process.env.REACT_APP_BACKEND_URL}${d.logo_url}`} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="h-9 w-9 rounded-full bg-white/10" />}
            <p className="truncate font-display text-[18px] font-semibold">{d.name || "Anonymous DEX"}</p>
          </div>
          <p className="mt-4 text-[12px] text-white/45">30d volume</p>
          <p className="font-display text-[22px] font-semibold">{fmtUsd(d.total_volume)}</p>
        </Link>
      ))}
      {!data && [0, 1, 2].map((i) => <div key={i} className="h-[150px] animate-pulse rounded-2xl bg-white/[0.04]" />)}
    </div>
  );
};

export default function OneHome() {
  const wallet = useDemoWallet();
  const { data: s } = useApi("/stats");
  return (
    <div data-testid="one-home">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[#6700ce]/25 blur-[140px]" />
        <div className="container-o relative py-20 md:py-28">
          <Eyebrow testid="one-hero-badge">Built on Orderly Network</Eyebrow>
          <h1 className="rise mt-6 font-display text-[44px] font-bold uppercase leading-[0.95] sm:text-[64px] lg:text-[92px]" data-testid="one-hero-title">Build your DEX<br /><span className="text-[#9c75ff]">Own your future</span></h1>
          <p className="mt-6 max-w-[640px] text-[16px] text-white/65 md:text-[18px]">Everything you need to run your own perpetuals exchange, whether you want a no-code launch or a fully custom build on the SDK.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <PrimaryBtn onClick={wallet} testid="one-start-building">Start building</PrimaryBtn>
            <Link to="/trade" data-testid="one-try-demo" className={ghost}>Try Demo DEX <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <Stats />
        </div>
      </section>
      <section className="container-o py-16 md:py-24" data-testid="one-integration">
        <SectionTitle title="From zero to a live DEX in 30 minutes" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <Card key={t} testid={`one-step-${t.toLowerCase()}`}><p className="font-mono text-[12px] text-[#9c75ff]">0{i + 1}</p><h3 className="mt-3 font-display text-[22px] font-semibold">{t}</h3><p className="mt-2 text-[14px] text-white/60">{d}</p></Card>
          ))}
        </div>
      </section>
      <section className="container-o py-16" data-testid="one-leaderboard-preview">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle title="Your DEX could be next" desc="The top builders on Orderly, ranked by 30d volume." />
          <Link to="/board" data-testid="one-view-leaderboard" className={ghost}>DEX leaderboard <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <Podium />
      </section>
      <section className="container-o py-16 md:py-24" data-testid="one-features">
        <SectionTitle title="Everything you need" desc="Tools to launch, tailor and grow your exchange." />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([I, t, d]) => (
            <Card key={t} testid={`one-feature-${t.toLowerCase().replace(/\s+/g, "-")}`}><I className="h-6 w-6 text-[#9c75ff]" /><h3 className="mt-4 font-display text-[18px] font-semibold">{t}</h3><p className="mt-2 text-[14px] text-white/60">{d}</p></Card>
          ))}
        </div>
      </section>
      <section className="container-o pb-24" data-testid="one-ready">
        <div className="rounded-3xl border border-[#9c75ff]/30 bg-gradient-to-br from-[#6700ce]/30 to-transparent p-8 md:p-14">
          <h2 className="font-display text-[32px] font-bold md:text-[48px]">Ready to launch your <span className="text-[#9c75ff]">DEX</span>?</h2>
          <p className="mt-3 max-w-[560px] text-white/65">Join {s ? fmtInt(s.live_builders) : "hundreds of"} builders who already run their exchange on Orderly One.</p>
          <PrimaryBtn onClick={wallet} testid="one-ready-start" className="mt-8">Start building</PrimaryBtn>
        </div>
      </section>
    </div>
  );
}
