import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useApi } from "@/hooks/useApi";
import { fmtUsd, fmtInt } from "@/lib/format";
import { useDemoWallet } from "@/components/site/DemoWallet";
import { Card, Eyebrow, PrimaryBtn, SectionTitle, ghost } from "@/components/one/Bits";

const TIERS = [["public", "Public", 3], ["silver", "Silver", 2.75], ["gold", "Gold", 2.5], ["platinum", "Platinum", 2], ["diamond", "Diamond", 1]];
const MIN_SPREAD = 0.1;
const HOW = [["Invite builders", "Share your distributor code with teams who are launching a DEX."], ["They trade", "Your invitees generate volume on Orderly."], ["You earn", "Receive fee share daily in USDC."]];
const PERKS = [["Priority onboarding", "Skip the usual queue and get set up quickly."], ["Builder launch support", "Get help taking the builders you bring live."], ["Growth visibility", "Work with Orderly on ecosystem campaigns."]];

export const calcEarnings = (dailyM, yourIdx, builderIdx, takerPct) => {
  const same = yourIdx === builderIdx;
  const vol = dailyM * 1e6;
  const spread = same ? MIN_SPREAD : Math.max(MIN_SPREAD, TIERS[builderIdx][2] - TIERS[yourIdx][2]);
  const daily = (same ? vol : vol * (takerPct / 100)) * (spread / 1e4);
  return { spread, same, daily, monthly: daily * 30, annual: daily * 365 };
};

const TierPicker = ({ label, value, onChange, testid }) => (
  <div data-testid={testid}>
    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">{label}</p>
    <div className="flex flex-wrap gap-2">
      {TIERS.map(([k, l], i) => <button key={k} type="button" onClick={() => onChange(i)} data-testid={`${testid}-${k}`} className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${value === i ? "bg-[#6700ce] text-white" : "border border-white/15 text-white/65 hover:text-white"}`}>{l}</button>)}
    </div>
  </div>
);

const Calculator = () => {
  const [vol, setVol] = useState(50);
  const [you, setYou] = useState(3);
  const [builder, setBuilder] = useState(0);
  const [taker, setTaker] = useState(60);
  const r = useMemo(() => calcEarnings(vol, you, builder, taker), [vol, you, builder, taker]);
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-[1.3fr_1fr]" data-testid="one-calculator">
      <Card className="space-y-6">
        <label className="block">
          <span className="flex justify-between text-[13px] text-white/60"><span>Total daily volume from your builders</span><span className="font-mono text-white" data-testid="one-calc-volume">${vol}M / day</span></span>
          <input type="range" min={1} max={500} value={vol} onChange={(e) => setVol(Number(e.target.value))} data-testid="one-calc-volume-slider" className="mt-3 w-full accent-[#9c75ff]" />
        </label>
        <TierPicker label="Your tier" value={you} onChange={setYou} testid="one-calc-your-tier" />
        <TierPicker label="Builder tier" value={builder} onChange={setBuilder} testid="one-calc-builder-tier" />
        <label className="block">
          <span className="flex justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45"><span>Assumptions</span><span className="text-white" data-testid="one-calc-taker">Taker ratio: {taker}%</span></span>
          <input type="range" min={10} max={100} step={5} value={taker} onChange={(e) => setTaker(Number(e.target.value))} data-testid="one-calc-taker-slider" className="mt-3 w-full accent-[#9c75ff]" />
        </label>
      </Card>
      <Card className="flex flex-col justify-between border-[#9c75ff]/30 bg-[#6700ce]/10">
        <div>
          <p className="text-[13px] text-white/60">Estimated monthly earnings</p>
          <p className="mt-2 font-display text-[44px] font-bold text-[#1DF6B5]" data-testid="one-calc-monthly">{fmtUsd(r.monthly)}</p>
          <p className="text-[12px] text-white/45">Paid daily in USDC</p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 text-[13px]">
          <div><p className="text-white/45">Daily</p><p className="font-mono" data-testid="one-calc-daily">{fmtUsd(r.daily)}</p></div>
          <div><p className="text-white/45">Annual</p><p className="font-mono" data-testid="one-calc-annual">{fmtUsd(r.annual)}</p></div>
        </div>
        <p className="mt-4 text-[12px] text-white/45" data-testid="one-calc-spread">Margin spread: {r.spread} bps {r.same ? "(same tier)" : "(on taker vol)"}</p>
      </Card>
    </div>
  );
};

const Ranking = () => {
  const { data, error } = useApi("/one/distributors");
  return (
    <section className="mt-20" data-testid="one-ranking">
      <SectionTitle title="Distributor ranking" desc="The top distributors by revenue earned so far." />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[["Active distributors", fmtInt(data?.active_distributors), "one-rank-active"], ["Historical volume referred", fmtUsd(data?.total_volume), "one-rank-volume"], ["Historical revenue paid", fmtUsd(data?.total_paid), "one-rank-paid"]].map(([l, v, id]) => (
          <Card key={l}><p className="text-[12px] text-white/45">{l}</p><p className="mt-1 font-display text-[26px] font-semibold" data-testid={id}>{data ? v : "—"}</p></Card>
        ))}
      </div>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-white/[0.08]">
        {error && !data ? <p className="py-12 text-center text-white/50" data-testid="one-rank-error">Could not load leaderboard.</p> : (
          <table className="w-full min-w-[640px] text-[13px]" data-testid="one-rank-table">
            <thead className="bg-white/[0.03] text-[12px] text-white/50"><tr><th className="px-4 py-3 text-left font-medium">#</th><th className="px-4 py-3 text-left font-medium">Distributor</th><th className="px-4 py-3 text-left font-medium">Tier</th><th className="px-4 py-3 text-right font-medium">Builders</th><th className="px-4 py-3 text-right font-medium">Total historical volume</th><th className="px-4 py-3 text-right font-medium">Historical earnings</th></tr></thead>
            <tbody>
              {(data?.rows || []).map((d) => (
                <tr key={d.rank} className="border-t border-white/[0.06]" data-testid={`one-rank-row-${d.rank}`}>
                  <td className="px-4 py-3 font-mono text-white/50">{d.rank}</td>
                  <td className="px-4 py-3"><p className="font-semibold">{d.name}</p><p className="text-[11px] text-white/40">{d.type}</p></td>
                  <td className="px-4 py-3">{d.tier || "—"}</td>
                  <td className="px-4 py-3 text-right font-mono">{d.builders}</td>
                  <td className="px-4 py-3 text-right font-mono">{fmtUsd(d.total_volume)}</td>
                  <td className="px-4 py-3 text-right font-mono text-[#1DF6B5]">{fmtUsd(d.earnings)}</td>
                </tr>
              ))}
              {!data && <tr><td colSpan={6} className="h-[200px] animate-pulse bg-white/[0.02]" /></tr>}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};

export default function OneDistributor() {
  const wallet = useDemoWallet();
  return (
    <div className="container-o py-14 md:py-20" data-testid="one-distributor-page">
      <Link to="/one/distributor/boosted" data-testid="one-distributor-boosted-badge"><Eyebrow>Join our boosted distributor program</Eyebrow></Link>
      <h1 className="rise mt-5 font-display text-[40px] font-bold leading-tight md:text-[64px]">Earn USDC by growing <span className="text-[#9c75ff]">Orderly</span></h1>
      <p className="mt-4 max-w-[620px] text-white/60 md:text-[18px]">Introduce builders to Orderly and get a share of the fees their DEXs generate, paid out every day.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <PrimaryBtn onClick={wallet} testid="one-become-distributor">Become a distributor</PrimaryBtn>
        <a href="#ranking" data-testid="one-see-ranking" className={ghost}>See current ranking</a>
      </div>

      <section className="mt-20" data-testid="one-how-it-works">
        <SectionTitle title="How it works" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">{HOW.map(([t, d], i) => <Card key={t}><p className="font-mono text-[12px] text-[#9c75ff]">0{i + 1}</p><h3 className="mt-2 font-display text-[20px] font-semibold">{t}</h3><p className="mt-2 text-[14px] text-white/60">{d}</p></Card>)}</div>
      </section>

      <section className="mt-20 rounded-3xl border border-[#9c75ff]/30 bg-gradient-to-br from-[#6700ce]/25 to-transparent p-8 md:p-12" data-testid="one-boosted-teaser">
        <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#c9b2ff]">Boosted distributor program</p>
        <h2 className="mt-3 font-display text-[30px] font-bold md:text-[44px]">Skip the ramp. Start at Platinum.</h2>
        <p className="mt-3 max-w-[600px] text-white/60">Distributors who are accepted start at the Platinum tier immediately, so the spread they earn is higher from day one.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">{PERKS.map(([t, d]) => <div key={t} className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-[#1DF6B5]" /><div><p className="font-semibold">{t}</p><p className="text-[13px] text-white/55">{d}</p></div></div>)}</div>
        <Link to="/one/distributor/boosted" data-testid="one-apply-boosted" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#6700ce] px-6 py-3 font-display font-semibold hover:bg-[#7c1ff0]">Apply for boosted distributor <ArrowRight className="h-4 w-4" /></Link>
      </section>

      <div id="ranking" className="scroll-mt-24"><Ranking /></div>

      <section className="mt-20" data-testid="one-calculator-section">
        <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#9c75ff]">Calculator</p>
        <SectionTitle title="How much could you earn?" />
        <Calculator />
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/[0.08]" data-testid="one-tier-table">
          <table className="w-full min-w-[420px] text-[13px]"><thead className="bg-white/[0.03] text-white/50"><tr><th className="px-4 py-2 text-left font-medium">Tier</th>{TIERS.map(([k, l]) => <th key={k} className="px-4 py-2 text-right font-medium">{l}</th>)}</tr></thead>
            <tbody><tr className="border-t border-white/[0.06]"><td className="px-4 py-2 text-white/60">Taker fee (bps)</td>{TIERS.map(([k, , b]) => <td key={k} className="px-4 py-2 text-right font-mono">{b}</td>)}</tr></tbody></table>
        </div>
      </section>

      <section className="mt-20 rounded-3xl border border-white/[0.08] bg-white/[0.02] p-8 md:p-12" data-testid="one-distributor-ready">
        <h2 className="font-display text-[30px] font-bold md:text-[44px]">Ready to start <span className="text-[#9c75ff]">earning</span>?</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{[["No upfront cost", "Free to join and start referring"], ["Daily USDC payouts", "Revenue paid every single day"], ["Permanent attribution", "Your builders, your revenue, forever"]].map(([t, d]) => <div key={t}><p className="font-semibold">{t}</p><p className="text-[13px] text-white/55">{d}</p></div>)}</div>
        <PrimaryBtn onClick={wallet} testid="one-distributor-apply-now" className="mt-8">Apply now</PrimaryBtn>
      </section>
    </div>
  );
}
