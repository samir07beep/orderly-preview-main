import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useDemoWallet } from "@/components/site/DemoWallet";
import { LanguagePicker } from "@/components/site/LanguagePicker";

export const ONE_NAV = [
  { label: "DEX leaderboard", to: "/board", id: "leaderboard" },
  { label: "Perpetual markets", to: "/one/markets", id: "markets" },
  { label: "Perp Anything", to: "/one/permissionless-listing", id: "perp-anything" },
  { label: "Distributor program", to: "/one/distributor", id: "distributor", end: true },
  { label: "Boosted distributor", to: "/one/distributor/boosted", id: "boosted" },
];

const navCls = ({ isActive }) => `rounded-full px-3 py-1.5 text-[14px] transition-colors ${isActive ? "bg-white/10 text-white" : "text-white/60 hover:text-white"}`;

const Footer = () => (
  <footer className="border-t border-white/[0.07]" data-testid="one-footer">
    <div className="container-o flex flex-col gap-4 py-8 text-[13px] text-white/45 md:flex-row md:items-center md:justify-between">
      <span>Orderly One · Built on Orderly Network</span>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Link to="/" data-testid="one-footer-home" className="hover:text-white">orderly.network</Link>
        <Link to="/docs/introduction/orderly-one/vanguard-distributor-program" data-testid="one-footer-docs" className="hover:text-white">Docs</Link>
        <Link to="/docs/introduction/terms-of-service" data-testid="one-footer-terms" className="hover:text-white">Terms of Service</Link>
        <Link to="/docs/introduction/privacy-policy" data-testid="one-footer-privacy" className="hover:text-white">Privacy Policy</Link>
      </div>
    </div>
  </footer>
);

export default function OneLayout() {
  const wallet = useDemoWallet();
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setMenu(false); window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="min-h-screen overflow-x-clip bg-[#07060b] text-white" data-testid="one-shell">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#07060b]/85 backdrop-blur-xl">
        <div className="container-o flex h-16 items-center gap-6">
          <Link to="/one" data-testid="one-logo-link" className="flex shrink-0 items-center gap-2">
            <img src="/images/orderly-logo.svg" alt="Orderly" className="h-[22px] w-auto" />
            <span className="rounded-md bg-[#6700ce]/30 px-2 py-0.5 font-display text-[12px] font-semibold text-[#c9b2ff]">One</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" data-testid="one-nav">
            {ONE_NAV.map((n) => <NavLink key={n.id} to={n.to} end={n.end} className={navCls} data-testid={`one-nav-${n.id}`}>{n.label}</NavLink>)}
          </nav>
          <LanguagePicker testid="one-lang" className="ml-auto" />
          <button type="button" onClick={wallet} data-testid="one-sign-in" className="whitespace-nowrap  rounded-full bg-[#6700ce] px-5 py-2 text-[14px] font-semibold transition-colors hover:bg-[#7c1ff0]">Sign in</button>
          <button type="button" onClick={() => setMenu((v) => !v)} data-testid="one-menu-toggle" aria-label="Menu" className="rounded-full border border-white/15 p-2 lg:hidden">
            {menu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
        {menu && (
          <nav className="container-o flex flex-col gap-1 pb-4 lg:hidden" data-testid="one-mobile-nav">
            {ONE_NAV.map((n) => <NavLink key={n.id} to={n.to} end={n.end} className={navCls} data-testid={`one-mobile-nav-${n.id}`}>{n.label}</NavLink>)}
          </nav>
        )}
      </header>
      <main><Outlet /></main>
      <Footer />
    </div>
  );
}
