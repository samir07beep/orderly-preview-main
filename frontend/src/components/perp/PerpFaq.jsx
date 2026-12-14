import { ext } from "@/lib/links";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { PerpSection, SectionHead } from "@/components/perp/SectionHead";
import { PA_URLS } from "@/components/perp/PerpHero";

const A = ({ href, children }) =>
  href.startsWith("/") ? (
    <Link to={href} className="text-[#9c75ff] underline underline-offset-4 hover:text-white">{children}</Link>
  ) : (
    <a href={href} {...ext(href)} className="text-[#9c75ff] underline underline-offset-4 hover:text-white">{children}</a>
  );

const FAQS = [
  { q: "Is creating a market the same as launching a DEX?", a: <>No. Perp Anything creates a Builder-operated perpetual market. A DEX frontend is the interface your traders use. Start with Builder onboarding if you need to set up your own trading frontend or SDK/API integration. <A href="/onboarding">Compare Builder launch paths</A>.</> },
  { q: "Who can use Perp Anything?", a: "Everyone." },
  { q: "What do I need to list a market?", a: "A $25,000 USDC Insurance Fund deposit and a valid price oracle/price feed. The $25K is a refundable deposit, not a fee - it can be withdrawn when the market is delisted and all obligations are settled." },
  { q: "Can I use my own oracle source?", a: <>Yes. You can use platform/CEX sources or custom oracle sources, depending on your market setup. <A href={PA_URLS.oracle}>Learn more about custom oracle</A>.</> },
  { q: "How is risk contained?", a: "Community Listed markets use builder-level isolation, including dedicated per-builder Insurance Fund, Isolated Margin model, and per-market controls (including reduce-only and delisting under unhealthy conditions)." },
  { q: "Is Orderly operating these markets?", a: "No. Each Perp Anything market is created and operated by its Builder, while Orderly provides matching, liquidation, settlement, parameter constraints, status transitions, and monitoring. Markets have isolated order books and market-scoped controls; markets assigned to the same Builder Insurance Fund share that fund's available coverage." },
  { q: "Who provides liquidity for these listings?", a: "You are responsible for providing liquidity, either by working with market makers or deploying market-making algorithms." },
  { q: "Where do traders find Community Listed markets?", a: <>Trading frontends choose whether to display Community Listed markets and which Builders to include. Listing a market does not automatically put it on every frontend. Where shown, the market identifies its operating Builder. <A href={PA_URLS.community}>Read about Community Listed markets</A>.</> },
  { q: "What needs attention after a market launches?", a: <>Operating a market includes monitoring liquidity, Insurance Fund coverage, price-source health, and market status. The Market Operations guide explains alerts and the conditions that can restrict or delist a market. <A href={PA_URLS.ops}>Read the market operations guide</A>.</> },
];

export const PerpFaq = () => {
  const [open, setOpen] = useState(null);
  return (
    <PerpSection testid="perp-faq-section">
      <SectionHead n="05" label="FAQ" title="Questions, answered." />
      <div className="mt-10 border-t border-white/10 md:mt-14">
        {FAQS.map((f, i) => {
          const on = open === i;
          return (
            <div key={f.q} className="border-b border-white/10">
              <button
                type="button"
                data-testid={`faq-question-${i}`}
                aria-expanded={on}
                onClick={() => setOpen(on ? null : i)}
                className="flex w-full items-center gap-4 py-6 text-left md:gap-8"
              >
                <span className="font-mono text-[12px] text-[#9c75ff]">[{String(i + 1).padStart(2, "0")}]</span>
                <span className="flex-1 font-display text-[18px] font-semibold md:text-[22px]">{f.q}</span>
                <Plus className={`h-5 w-5 shrink-0 text-white/60 transition-transform duration-300 ${on ? "rotate-45" : ""}`} />
              </button>
              <div className={`grid transition-[grid-template-rows] duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden">
                  <p data-testid={`faq-answer-${i}`} hidden={!on} className="pb-6 pl-10 pr-8 text-[15px] leading-[1.7] text-white/65 md:pl-16">
                    {f.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </PerpSection>
  );
};

export const PerpCta = () => (
  <PerpSection testid="perp-cta-section">
    <div className="text-center">
      <h2 className="font-display text-[44px] font-bold leading-[1.02] tracking-[-0.02em] md:text-[88px]">
        First to <span className="text-[#9c75ff]">list</span>,<br />first to <span className="text-[#9c75ff]">earn</span>.
      </h2>
      <p className="mx-auto mt-6 max-w-[620px] text-[16px] leading-[1.6] text-white/65 md:text-[18px]">
        Choose your frontend launch path, then review the listing requirements and responsibilities for operating a market.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link to="/onboarding" data-testid="perp-cta-onboarding-button" className="btn-primary rounded-full px-8 py-4 font-display text-[17px] font-semibold">
          Explore Builder onboarding
        </Link>
        <a href={PA_URLS.docs} {...ext(PA_URLS.docs)} data-testid="perp-cta-docs-button" className="btn-outline rounded-full px-8 py-4 font-display text-[17px] font-semibold">
          Read full docs
        </a>
      </div>
    </div>
  </PerpSection>
);
