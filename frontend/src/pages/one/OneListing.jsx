import { Link } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { useDemoWallet } from "@/components/site/DemoWallet";
import { Card, Eyebrow, PrimaryBtn, SectionTitle, ghost } from "@/components/one/Bits";
import { FaqList } from "@/components/site/FaqList";

const DOCS = "/docs/build-on-omnichain/perp-anything/introduction";
const BENEFITS = [
  ["No listing bottleneck", "No waiting on an exchange team. Once you're eligible, you choose when your market goes live."],
  ["Full configuration control", "You set the symbol, price source, leverage, fees and the other trading parameters."],
  ["Market economics", "Your DEX takes the builder share of the fees from every market you launch."],
  ["Builder-level isolation", "Risk stays with the builder who listed the market, so other markets are not exposed."],
];
const STEPS = [
  ["Become eligible", "Finish builder onboarding and get your Orderly One account ready to list markets."],
  ["Configure your market", "Choose the symbol, oracle and price sources, and the risk and fee parameters."],
  ["Set launch time", "Pick a start time for the market, or launch it right away."],
  ["Build liquidity and activate", "Markets begin in POST_ONLY. They move to ACTIVE automatically once enough liquidity builds up."],
];
const FAQ = [
  { q: "Is Orderly operating these markets?", a: "No. The listing builder configures and runs each Community Listed market. Orderly supplies the matching and settlement infrastructure." },
  { q: "How is risk contained?", a: "Each builder has a dedicated Insurance Fund, and Community Listed markets use isolated margin, so any shortfall stays with that builder's markets." },
  { q: "Is the Insurance Fund a fee?", a: "No. It is a deposit that acts as a risk buffer for liquidation shortfalls while the market is active." },
  { q: "Can I use my own oracle source?", a: <>Yes. You can configure a custom oracle as the price feed. <Link className="text-[#9c75ff] underline" to="/docs/build-on-omnichain/perp-anything/market-operations">Learn about Custom Oracle</Link></> },
  { q: "Need to fund the Insurance Fund?", a: <>A Permissionless Vault can help you raise it from the community. <Link className="text-[#9c75ff] underline" to="/docs/introduction/trade-on-orderly/permissionless-vault">Learn about Permissionless Vault</Link></> },
];

export default function OneListing() {
  const wallet = useDemoWallet();
  return (
    <div className="container-o py-14 md:py-20" data-testid="one-listing-page">
      <Link to="/one/markets" data-testid="one-back-to-markets" className="inline-flex items-center gap-1 text-[13px] text-white/50 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Back to markets</Link>
      <div className="mt-6"><Eyebrow>Perp Anything</Eyebrow></div>
      <h1 className="rise mt-5 max-w-[900px] font-display text-[38px] font-bold leading-tight md:text-[60px]" data-testid="one-listing-title">If it has a price feed, it can be a perpetual market.</h1>
      <p className="mt-5 max-w-[680px] text-[16px] text-white/60 md:text-[18px]">Perp Anything lets any builder list a perpetual market on Orderly: crypto, real-world assets or pre-TGE tokens. You bring the price feed and the Insurance Fund, and you control the parameters.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <PrimaryBtn onClick={wallet} testid="one-listing-launch">Launch your market</PrimaryBtn>
        <Link to={DOCS} data-testid="one-listing-docs" className={ghost}>Read full docs</Link>
      </div>

      <section className="mt-20" data-testid="one-listing-benefits">
        <SectionTitle title="Builder-led market creation" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">{BENEFITS.map(([t, d]) => <Card key={t}><h3 className="font-display text-[19px] font-semibold">{t}</h3><p className="mt-2 text-[14px] text-white/60">{d}</p></Card>)}</div>
      </section>

      <section className="mt-20" data-testid="one-listing-steps">
        <SectionTitle title="How launch works" desc="From setup to ACTIVE in four steps." />
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {STEPS.map(([t, d], i) => <li key={t}><Card className="h-full"><p className="font-mono text-[12px] text-[#9c75ff]">Step {i + 1}</p><h3 className="mt-2 font-display text-[18px] font-semibold">{t}</h3><p className="mt-2 text-[14px] text-white/60">{d}</p></Card></li>)}
        </ol>
      </section>

      <section className="mt-20 grid gap-4 md:grid-cols-2" data-testid="one-listing-requirements">
        <Card>
          <h2 className="font-display text-[22px] font-semibold">Two requirements during promotion</h2>
          <ul className="mt-5 space-y-4 text-[14px]">
            <li><p className="font-semibold">Valid oracle / price feed</p><p className="text-white/55">A dependable feed that the market's mark and index prices are based on.</p></li>
            <li><p className="font-semibold">$25k Insurance Fund per active symbol</p><p className="text-white/55">Risk buffer for potential liquidation shortfalls.</p></li>
          </ul>
        </Card>
        <Card>
          <h2 className="font-display text-[22px] font-semibold">What stays isolated</h2>
          <ul className="mt-5 space-y-3 text-[14px] text-white/75">
            {["Dedicated per-builder Insurance Fund", "Isolated margin for Community Listed markets", "Losses that can't spill into other builders' markets"].map((t) => <li key={t} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1DF6B5]" />{t}</li>)}
          </ul>
        </Card>
      </section>

      <section className="mt-20" data-testid="one-listing-faq">
        <SectionTitle title="Questions builders usually ask" />
        <div className="mt-6"><FaqList items={FAQ} testid="one-listing-faq" /></div>
      </section>

      <section className="mt-20 rounded-3xl border border-[#9c75ff]/30 bg-gradient-to-br from-[#6700ce]/25 to-transparent p-8 md:p-12" data-testid="one-listing-cta">
        <h2 className="font-display text-[28px] font-bold md:text-[40px]">Launch your market now</h2>
        <p className="mt-3 max-w-[560px] text-white/60">Sign in to Orderly One, set up your feed and parameters, and pick a launch time.</p>
        <PrimaryBtn onClick={wallet} testid="one-listing-cta-launch" className="mt-7">Launch your market</PrimaryBtn>
      </section>
    </div>
  );
}
