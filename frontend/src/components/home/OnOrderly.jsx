import { ExternalLink } from "lucide-react";
import { URLS } from "@/lib/links";
import { SmartLink } from "@/components/site/SmartLink";
import { Carousel } from "@/components/home/Carousel";

const BG = ["#3f0086", "#6700ce", "#4c00a3", "#3f0086"];

const CARDS = [
  { title: "Launch a branded Perp DEX", label: "Orderly One", href: URLS.orderlyOne, img: "/images/macbook-static-mobile.webp" },
  { title: "Add perps to your dApp or wallet", label: "SDK & API", href: URLS.sdkApi, code: true },
  { title: "List any market", label: "Perp Anything", href: "/perp-anything", tickers: ["XAU", "NVDA", "TSLA", "SPX500"] },
  { title: "Earn with Vaults", label: "Vaults", href: URLS.vaults, vault: true },
];

const Decor = ({ c }) => {
  if (c.img) return <img src={c.img} alt="" loading="lazy" className="pointer-events-none absolute -right-6 bottom-20 w-[78%] max-w-[330px] object-contain opacity-95" />;
  if (c.code)
    return (
      <pre className="pointer-events-none absolute bottom-24 left-7 right-7 overflow-hidden rounded-2xl bg-black/30 p-4 font-mono text-[12px] leading-[1.7] text-white/70 md:left-9 md:right-9">
        <span className="text-[#44ded3]">import</span> {"{ OrderlyAppProvider }"}{"\n"}
        <span className="text-[#44ded3]">from</span> <span className="text-[#d9c6ff]">"@orderly.network/react-app"</span>;{"\n\n"}
        {"<OrderlyAppProvider brokerId="}<span className="text-[#d9c6ff]">"you"</span>{">"}
      </pre>
    );
  if (c.tickers)
    return (
      <div className="pointer-events-none absolute bottom-24 left-7 flex flex-wrap gap-2 md:left-9">
        {c.tickers.map((t) => (
          <span key={t} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[13px]">{t}-PERP</span>
        ))}
      </div>
    );
  return (
    <div className="pointer-events-none absolute bottom-24 left-7 right-7 rounded-2xl bg-black/25 p-4 md:left-9 md:right-9">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">Protocol vault</p>
      <div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-2 w-2/3 rounded-full bg-[#9c75ff]" /></div>
    </div>
  );
};

export const OnOrderly = () => (
  <Carousel title="On Orderly" testid="on-orderly-section">
    {CARDS.map((c, i) => (
      <SmartLink
        key={c.label}
        href={c.href}
        data-testid={`on-orderly-card-${c.label.toLowerCase().replace(/[^a-z]+/g, "-")}`}
        className="card-lift group relative flex h-[440px] w-[82vw] max-w-[403px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[28px] p-7 md:h-[475px] md:p-9"
        style={{ background: BG[i] }}
      >
        <h3 className="relative z-10 font-display text-[36px] font-bold leading-[1.1] md:text-[44px]">{c.title}</h3>
        <Decor c={c} />
        <span className="relative z-10 flex items-center gap-2 self-end font-display text-[20px] font-bold md:text-[22px]">
          {c.label}
          <ExternalLink className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </SmartLink>
    ))}
  </Carousel>
);
