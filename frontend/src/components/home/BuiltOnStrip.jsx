import { Link } from "react-router-dom";
import { URLS } from "@/lib/links";

const DEXES = [
  { name: "Vanta", logo: "/images/dex-leaderboard/vanta_exchange.webp", href: "https://vanta.exchange" },
  { name: "ALPIX", logo: "/images/logos/Alpix.jpg", href: "https://app.alpix.io" },
  { name: "Raydium", logo: "/images/dex-leaderboard/raydium.webp", href: "https://perps.raydium.io" },
  { name: "FastX", logo: "/images/dex-leaderboard/fastx.webp", href: "https://fastx.co" },
  { name: "rwaperp", logo: "/images/dex-leaderboard/rwaperp_xyz.webp", href: "https://rwaperp.xyz" },
  { name: "WOOFi Pro", logo: "/images/dex-leaderboard/woofi_pro.webp", href: "https://pro.woofi.com" },
  { name: "BTSE DEX", logo: "/images/logos/btse.png", href: "https://dex.btse.com/" },
  { name: "Aden", logo: "/images/dex-leaderboard/aden.webp", href: "https://perp.aden.io" },
  { name: "FillX", logo: "/images/dex-leaderboard/fillx.webp", href: "https://fillx.io" },
  { name: "pangolin", logo: "/images/dex-leaderboard/pangoperps.webp", href: "https://perps.pangolin.exchange" },
];

export const BuiltOnStrip = () => (
  <section data-testid="built-on-section" className="container-o pb-14 pt-4">
    <div className="flex items-center gap-5">
      <Link
        to={URLS.liveBoard}
        data-testid="built-on-title-link"
        className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-[#9c75ff]"
      >
        Built on Orderly
      </Link>
      <span className="h-px flex-1 bg-white/10" />
    </div>
    <div className="mt-6 flex items-center gap-4">
      <img src="/images/depth-hero/orderly-icon-white.svg" alt="Orderly" className="h-10 w-10 shrink-0 md:h-12 md:w-12" />
      <span className="h-14 w-px shrink-0 bg-white/20" />
      <div className="marquee-pause edge-fade-x min-w-0 flex-1 overflow-hidden" data-testid="built-on-marquee">
        <div className="marquee-x" style={{ "--dur": "60s" }}>
          {[...DEXES, ...DEXES].map((d, i) => (
            <a
              key={i}
              href={d.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Explore ${d.name} (opens in a new tab)`}
              data-testid={i < DEXES.length ? `built-on-${d.name.toLowerCase().replace(/\s+/g, "-")}` : undefined}
              className="flex items-center gap-3 border-r border-white/15 px-8 py-2 opacity-90 transition-opacity hover:opacity-100 md:px-12"
            >
              <img src={d.logo} alt="" className="h-9 w-9 rounded-full object-cover" />
              <span className="whitespace-nowrap font-display text-[22px] font-bold tracking-[-0.02em] md:text-[26px]">{d.name}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  </section>
);
