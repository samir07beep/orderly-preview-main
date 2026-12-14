import { ext } from "@/lib/links";
import { Link } from "react-router-dom";
import { PerpSection, SectionHead } from "@/components/perp/SectionHead";
import { PA_URLS } from "@/components/perp/PerpHero";
import { Reveal } from "@/components/site/Reveal";

const STEPS = [
  { n: "01", chip: "ANY ORACLE", title: "Connect a price feed", body: "Use any exchange index, platform oracle, or your own custom oracle." },
  { n: "02", chip: "$25K USDC", title: "Post the deposit", body: "$25,000 USDC into your dedicated Insurance Fund. A risk buffer, not a fee - withdrawable when you delist, though it can be drawn down to cover bad debt in your market." },
  { n: "03", chip: "SELF-SERVE", title: "Configure & schedule", body: "Set symbol, parameters, pricing source, and market-maker accounts from the Builder dashboard. Choose your go-live time." },
  { n: "04", chip: "AUTO-ACTIVATE", title: "Go live & earn", body: "Market opens POST_ONLY, then auto-activates once ±5% depth holds $25K per side for 10 minutes. Fees start flowing immediately." },
];

const GUIDES = [
  { label: "Crypto", href: PA_URLS.docs },
  { label: "RWA", href: PA_URLS.rwa },
  { label: "Pre-TGE", href: PA_URLS.pretge },
];

const ULink = ({ href, children, testid }) => (
  <a href={href} {...ext(href)} data-testid={testid} className="text-[#9c75ff] underline underline-offset-4 hover:text-white">
    {children}
  </a>
);

export const TheProcess = () => (
  <PerpSection testid="perp-process-section">
    <SectionHead n="04" label="The process" title="From price feed to profit in four steps.">
      <p className="mt-6 max-w-[760px] text-[15px] leading-[1.65] text-white/60 md:text-[16px]">
        Perp Anything lets Builders create and operate perpetual futures markets on Orderly. You choose the price source and arrange liquidity; Orderly handles matching, liquidation and settlement.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-5 text-[14px]">
        <span className="text-white/60">Listing guides</span>
        {GUIDES.map((g) => (
          <ULink key={g.label} href={g.href} testid={`perp-guide-${g.label.toLowerCase()}`}>{g.label} ↗</ULink>
        ))}
      </div>
    </SectionHead>
    <div className="mt-12 border-t border-white/10">
      {STEPS.map((s, i) => (
        <Reveal key={s.n} delay={i * 80} className="grid gap-4 border-b border-white/10 py-9 md:grid-cols-[170px_1fr_1fr] md:gap-8" data-testid={`perp-step-${s.n}`}>
          <span className="font-display text-[56px] font-bold leading-none text-transparent md:text-[72px]" style={{ WebkitTextStroke: "1.5px #9c75ff" }}>
            {s.n}
          </span>
          <div>
            <span className="inline-block rounded-full border border-[#9c75ff]/40 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#9c75ff]">{s.chip}</span>
            <h3 className="mt-3 font-display text-[24px] font-semibold md:text-[28px]">{s.title}</h3>
          </div>
          <p className="text-[15px] leading-[1.65] text-white/60 md:pt-2">{s.body}</p>
        </Reveal>
      ))}
    </div>
    <Reveal className="mt-12 rounded-[24px] bg-[#130e1d] p-6 md:p-8" data-testid="perp-capital-treatment">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9c75ff]">Capital treatment</p>
      <p className="mt-3 text-[15px] leading-[1.6] text-white/65">
        The $25K is a deposit, not a payment. It sits in your market's Insurance Fund as a risk buffer and can be withdrawn once the market is delisted and obligations are settled. As a backstop, it can be drawn down to cover bad debt if your market defaults - so it's refundable, not risk-free. Your real cost of entry: liquidity, not capital burned.
      </p>
    </Reveal>
    <p className="mt-8 max-w-[800px] text-[14px] leading-[1.65] text-white/55">
      Community Listed markets have separate order books and liquidity. Each frontend chooses which markets to display. Builders remain responsible for liquidity and market health; see the <ULink href={PA_URLS.ops}>market operations guide</ULink>. RWA uses supported assets and sessions; Pre-TGE requires a separate setup with Orderly.
    </p>
    <p className="mt-4 text-[14px] text-white/55">
      Need a DEX frontend first?{" "}
      <Link to="/onboarding" data-testid="perp-builder-onboarding-link" className="text-[#9c75ff] underline underline-offset-4 hover:text-white">
        Builder onboarding →
      </Link>
    </p>
  </PerpSection>
);
