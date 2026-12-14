import { Link } from "react-router-dom";
import { URLS } from "@/lib/links";

const Pill = ({ testid, title, text, cta, href, internal }) => {
  const cls = "group flex items-center gap-2 whitespace-nowrap text-[12px] sm:text-[14px]";
  const inner = (
    <>
      <span className="rounded-[4px] bg-[#9c75ff] px-1.5 py-[1px] font-mono text-[9px] tracking-[0.12em] text-[#1a0538] sm:text-[10px]">NEW</span>
      <span className="font-display font-bold text-white">{title}</span>
      <span className="hidden text-white/85 sm:inline">- {text}</span>
      <span className="font-mono text-[11px] text-white/80 transition-transform duration-200 group-hover:translate-x-1 sm:text-[12px]">{cta} →</span>
    </>
  );
  return internal ? (
    <Link to={href} data-testid={testid} className={cls}>{inner}</Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" data-testid={testid} className={cls}>{inner}</a>
  );
};

export const AnnouncementBar = () => (
  <div
    data-testid="announcement-bar"
    className="relative z-50 bg-gradient-to-r from-[#3a0a7a] via-[#6700ce] to-[#3a0a7a]"
  >
    <div className="container-o flex min-h-[40px] flex-col items-center justify-center gap-1 py-2 sm:flex-row sm:gap-8 sm:py-0">
      <Pill testid="announcement-demo-dex" title="Demo DEX" text="explore the Orderly trading experience" cta="Try it" href={URLS.demoDex} internal />
      <span className="hidden h-4 w-px bg-white/25 sm:block" />
      <Pill testid="announcement-perp-anything" title="Perp Anything" text="if it has a price feed, it can be a perp" cta="Explore" href="/perp-anything" internal />
    </div>
  </div>
);
