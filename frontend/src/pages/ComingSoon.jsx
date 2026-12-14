import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { NAV_GROUPS } from "@/lib/links";

const KNOWN = Object.fromEntries(NAV_GROUPS.flatMap((g) => g.items).filter((i) => i.href.startsWith("/")).map((i) => [i.href, i.label]));

export default function ComingSoon() {
  const { pathname } = useLocation();
  const name = KNOWN[pathname] || pathname.replace(/^\//, "").replace(/[-/]/g, " ") || "This page";
  return (
    <section data-testid="coming-soon-page" className="container-o relative overflow-hidden py-28 md:py-40">
      <div className="pointer-events-none absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-[#6700ce]/30 blur-[120px]" />
      <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-[#9c75ff]" data-testid="coming-soon-page-name">{name}</p>
      <h1 className="mt-5 font-condensed text-[72px] font-extrabold uppercase leading-[0.9] tracking-[-0.03em] md:text-[140px]" data-testid="coming-soon-heading">
        Page not found
      </h1>
      <p className="mt-8 max-w-[560px] font-display text-[18px] text-white/75 md:text-[22px]">
        This page doesn't exist. Explore the live network on the homepage or the stats dashboard.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link to="/" data-testid="coming-soon-home-link" className="btn-primary flex items-center gap-2 rounded-full px-7 py-4 font-display text-[17px] font-semibold">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
        <Link to="/dashboard" data-testid="coming-soon-dashboard-link" className="btn-outline rounded-full px-7 py-4 font-display text-[17px] font-semibold">
          View Dashboard
        </Link>
      </div>
    </section>
  );
}
