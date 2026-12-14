import { useState } from "react";
import { PerpSection, SectionHead } from "@/components/perp/SectionHead";

const CATS = [
  { title: "US Equities", examples: "TSLA · NVDA · AAPL", note: "The NYSE trades 32 hours a week. Your perps trade 24/7 - no broker, no PDT rule, open to the whole world.", icons: ["tsla", "appl", "msft"] },
  { title: "Asian Equities", examples: "SSE · HKEX · KRX", note: "From Shanghai to Hong Kong to Seoul, major Asian equity markets remain largely untapped by perps. The next frontier is waiting to be unlocked.", text: ["SSE", "HKEX", "KRX"] },
  { title: "Commodities & FX", examples: "Gold · Oil · USD/JPY", note: "FX turns over $7.5T a day - the deepest markets on Earth, with almost nothing onchain. That flow is barely tapped.", icons: ["xau", "cl", "jpy"] },
  { title: "Indexes & ETFs", examples: "SPX · NAS100 · QQQ", note: "One symbol captures the entire macro trade. Index perps earn in every direction, in every regime.", icons: ["spx500", "nas100", "qqq"] },
];

const ASSETS = { appl: "Apple", wdc: "Western Digital", msft: "Microsoft", tsla: "Tesla", googl: "Google", samsung: "Samsung", amzn: "Amazon", spcx: "SpaceX", hood: "Robinhood", skhy: "SK Hynix", intc: "Intel", amd: "AMD", crcl: "Circle", meta: "Meta", baba: "Alibaba", xau: "Gold", cl: "Crude Oil", jpy: "Japanese Yen", spx500: "S&P 500", nas100: "Nasdaq 100", qqq: "QQQ" };
const WHITE_BG = { msft: true, googl: true, skhy: true };

const Icon = ({ k, size = 52 }) => (
  <img
    src={`/images/logos/${k}.png`}
    alt={ASSETS[k]}
    title={ASSETS[k]}
    className={`shrink-0 rounded-full object-cover ${WHITE_BG[k] ? "bg-white p-2" : ""}`}
    style={{ width: size, height: size }}
  />
);

export const Opportunity = () => {
  const [active, setActive] = useState(0);
  return (
    <>
      <PerpSection testid="perp-opportunity-section">
        <SectionHead n="02" label="The opportunity" title="First to list, first to earn.">
          <p className="mt-6 max-w-[560px] text-[14px] leading-[1.65] text-white/55 md:text-[16px]">
            The biggest fee streams go to whoever lists first.{" "}
            <span className="font-semibold text-white">Most barely trade as perps anywhere else - and where they do, they're gated behind brokers and market hours.</span>
          </p>
        </SectionHead>
        <div className="mt-8 md:mt-14">
          {CATS.map((c, i) => {
            const on = active === i;
            return (
              <button
                key={c.title}
                type="button"
                data-testid={`perp-opportunity-${i}`}
                aria-expanded={on}
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                className="flex w-full gap-5 border-t border-white/10 py-6 text-left last:border-b md:gap-8 md:py-8"
              >
                <span className={`pt-3 font-mono text-[13px] ${on ? "text-[#9c75ff]" : "text-white/35"}`}>0{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-4">
                    <span className={`font-condensed text-[34px] font-extrabold uppercase leading-none tracking-[-0.02em] transition-colors duration-300 sm:text-[56px] md:text-[80px] ${on ? "text-white" : "text-white/15"}`}>
                      {c.title}
                    </span>
                    {on && (
                      <span className="flex gap-2">
                        {c.icons
                          ? c.icons.map((k) => <Icon key={k} k={k} />)
                          : c.text.map((t) => (
                              <span key={t} className="flex h-[52px] items-center rounded-full bg-[#221e30] px-4 font-mono text-[13px]">{t}</span>
                            ))}
                      </span>
                    )}
                  </span>
                  {on && (
                    <span className="mt-4 block">
                      <span className="block font-mono text-[12px] tracking-[0.1em] text-[#9c75ff]">{c.examples}</span>
                      <span className="mt-2 block max-w-[600px] text-[15px] leading-[1.6] text-white/60">{c.note}</span>
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </PerpSection>
      <div className="edge-fade-x overflow-hidden border-t border-white/[0.12] py-10" data-testid="perp-asset-marquee">
        <div className="marquee-x gap-4" style={{ "--dur": "50s" }}>
          {[...Object.keys(ASSETS), ...Object.keys(ASSETS)].map((k, i) => (
            <Icon key={i} k={k} size={64} />
          ))}
        </div>
      </div>
    </>
  );
};
