import { ext } from "@/lib/links";
import { useStats } from "@/hooks/useStats";
import { useMarkets } from "@/hooks/useMarkets";
import { fmtInt, fmtUsd } from "@/lib/format";
import { AsciiChart } from "@/components/perp/AsciiChart";

export const PA_URLS = {
  launch: "/one/permissionless-listing",
  docs: "/docs/build-on-omnichain/perp-anything/introduction",
  rwa: "/docs/build-on-omnichain/perp-anything/rwa-markets",
  pretge: "/docs/build-on-omnichain/perp-anything/pre-tge-listing",
  ops: "/docs/build-on-omnichain/perp-anything/market-operations",
  oracle: "/docs/build-on-omnichain/user-flows/builder-oracle",
  community: "/docs/build-on-omnichain/perp-anything/introduction#what-traders-see",
};

const Letters = ({ text, delay = 0 }) => (
  <span className="inline-flex overflow-hidden" aria-label={text}>
    {text.split("").map((c, i) => (
      <span key={i} aria-hidden="true" className="rise inline-block" style={{ animationDelay: `${delay + i * 45}ms` }}>
        {c}
      </span>
    ))}
  </span>
);

const Stat = ({ value, label, testid, loading }) => (
  <div className="flex flex-col gap-1.5">
    {loading ? (
      <span className="skeleton-o h-[40px] w-[150px]" />
    ) : (
      <span data-testid={testid} className="font-display text-[28px] font-bold leading-none tracking-[-0.02em] text-[#9c75ff] md:text-[44px]">
        {value}
      </span>
    )}
    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#cbccd6] md:text-[12px]">{label}</span>
  </div>
);

export const PerpHero = () => {
  const { data, loading } = useStats();
  const markets = useMarkets();
  return (
    <section data-testid="perp-hero" className="relative overflow-hidden">
      <AsciiChart className="pointer-events-none absolute right-0 top-0 hidden h-full w-[48%] opacity-90 lg:block" />
      <div className="relative mx-auto max-w-[1200px] px-5 pb-20 pt-12 md:px-12 md:pt-24">
        <h1 data-testid="perp-hero-title" aria-label="PERP ANYTHING™" className="font-condensed text-[64px] font-extrabold leading-[0.88] tracking-[-0.03em] sm:text-[96px] lg:text-[112px]">
          <Letters text="PERP" />
          <br />
          <Letters text="ANYTHING" delay={180} />
          <sup className="ml-1 align-top text-[16px] font-normal md:text-[22px]">™</sup>
        </h1>
        <p data-testid="perp-hero-subtitle" className="rise mt-7 font-display text-[20px] text-[#9c75ff] md:text-[24px]" style={{ animationDelay: "500ms" }}>
          List a Perpetual Market for Any Asset
        </p>
        <p className="rise mt-5 max-w-[520px] font-display text-[16px] leading-[1.65] text-white/75 md:text-[18px]" style={{ animationDelay: "600ms" }}>
          Gold. Oil. Commodity. Chips. FX. If it has a price feed, it can be a perp - and you can own it. Orderly runs the engine. You run the market and keep the revenue.
        </p>
        <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "700ms" }}>
          <a href={PA_URLS.launch} {...ext(PA_URLS.launch)} data-testid="perp-launch-market-button" className="btn-primary rounded-full px-8 py-4 font-display text-[16px] font-semibold">
            Launch your market
          </a>
          <a href={PA_URLS.docs} {...ext(PA_URLS.docs)} data-testid="perp-read-docs-button" className="btn-outline rounded-full px-8 py-4 font-display text-[16px] font-semibold">
            Read full docs
          </a>
        </div>
        <div className="rise mt-8 flex gap-6 md:gap-9" style={{ animationDelay: "800ms" }}>
          <Stat testid="perp-stat-total-volume" value={fmtUsd(data?.total_volume)} label="Total trading volume" loading={loading && !data} />
          <span className="w-px self-stretch bg-white/15" />
          <Stat
            testid="perp-stat-active-markets"
            value={markets.rows.length ? fmtInt(markets.rows.length) : fmtInt(data?.markets_count)}
            label="Active markets"
            loading={markets.loading && !data}
          />
        </div>
      </div>
    </section>
  );
};
