import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { URLS, ext } from "@/lib/links";

export const TICKERS = ["XAU", "BTC", "ETH", "SOL", "NVDA", "TSLA", "XAG", "BNB", "XRP", "AAPL", "DOGE", "LINK", "MSFT", "AVAX", "SUI", "AMZN", "HYPE", "AAVE", "META", "LTC", "COIN", "NEAR", "AMD", "UNI"];

const VerticalTicker = () => (
  <Link
    to="/perp-anything"
    data-testid="hero-ticker"
    aria-label="Explore Perp Anything markets"
    className="group relative hidden h-[560px] overflow-hidden border-l border-[#3f0086] pl-6 lg:block"
  >
    <div className="marquee-y" style={{ "--dur": "70s" }}>
      {[...TICKERS, ...TICKERS].map((t, i) => (
        <span key={i} className={`ticker-word block text-[170px] xl:text-[190px] ${i % 3 === 1 ? "text-[#9c4dff]" : "text-[#7a00f0]"}`}>
          {t}
        </span>
      ))}
    </div>
    <div className="hero-fade-top pointer-events-none absolute inset-x-0 top-0 h-[42%]" />
    <div className="hero-fade-bottom pointer-events-none absolute inset-x-0 bottom-0 h-[42%]" />
    <span className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/20 bg-[#090610]/70 px-4 py-2 font-display text-[14px] font-semibold opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
      Explore Perp Anything <ArrowUpRight className="h-4 w-4" />
    </span>
  </Link>
);

const HorizontalTicker = () => (
  <Link to="/perp-anything" data-testid="hero-ticker-mobile" className="edge-fade-x relative block overflow-hidden py-2 lg:hidden">
    <div className="marquee-x gap-6" style={{ "--dur": "50s" }}>
      {[...TICKERS, ...TICKERS].map((t, i) => (
        <span key={i} className={`ticker-word text-[84px] ${i % 2 ? "text-[#9c4dff]" : "text-[#5a00b5]"}`}>
          {t}
        </span>
      ))}
    </div>
    <span className="mt-2 flex items-center gap-1.5 px-5 font-display text-[14px] font-semibold text-[#9c75ff]">
      Explore Perp Anything <ArrowUpRight className="h-4 w-4" />
    </span>
  </Link>
);

export const Hero = () => (
  <section data-testid="hero-section" className="relative">
    <div className="container-o grid items-center gap-10 pb-10 pt-8 lg:grid-cols-[1.35fr_1fr] lg:pb-6 lg:pt-6">
      <div className="py-6 lg:py-20">
        <h1
          data-testid="hero-heading"
          className="rise font-condensed text-[64px] font-extrabold leading-[0.9] tracking-[-0.03em] sm:text-[92px] xl:text-[118px]"
        >
          LAUNCH YOUR
          <br />
          OWN PERP DEX
        </h1>
        <p data-testid="hero-subcopy" className="rise mt-8 font-display text-[20px] text-white/90 md:text-[26px]" style={{ animationDelay: "120ms" }}>
          Your brand. Your fees. List any market.
        </p>
        <div className="rise mt-10 flex flex-wrap gap-4" style={{ animationDelay: "240ms" }}>
          <a href={URLS.startBuilding} {...ext(URLS.startBuilding)} data-testid="hero-start-building-button" className="btn-primary rounded-full px-[30px] py-[15px] font-display text-[18px] font-semibold">
            Start Building
          </a>
          <Link to={URLS.startTrading} data-testid="hero-start-trading-button" className="btn-outline rounded-full px-[30px] py-[15px] font-display text-[18px] font-semibold">
            Start Trading
          </Link>
        </div>
      </div>
      <VerticalTicker />
    </div>
    <HorizontalTicker />
  </section>
);
