import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { HEADER_NAV, slug } from "@/lib/links";
import { SmartLink } from "@/components/site/SmartLink";
import { MobileMenu } from "@/components/site/MobileMenu";
import { DrainerButton } from "@/components/drainer/DrainerButton";

const Dropdown = ({ item }) => (
  <div
    data-testid={`nav-dropdown-${slug(item.label)}`}
    className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3"
  >
    <div className="flex gap-8 rounded-2xl border border-white/10 bg-[#130e1d]/95 p-5 shadow-[0_30px_80px_-20px_rgba(103,0,206,0.6)] backdrop-blur-xl">
      {item.groups.map((g) => (
        <div key={g.label} className="min-w-[180px]">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9c75ff]">{g.label}</p>
          <ul className="space-y-1">
            {g.items.map((l) => (
              <li key={l.label}>
                <SmartLink
                  href={l.href}
                  data-testid={`nav-${slug(item.label)}-${slug(l.label)}`}
                  className="block rounded-lg px-2 py-1.5 text-[14px] text-white/80 transition-colors duration-150 hover:bg-white/5 hover:text-white"
                >
                  {l.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
);

export const Header = () => {
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuTop, setMenuTop] = useState(72);
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  return (
    <header
      ref={ref}
      data-testid="site-header"
      className={`sticky top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-300 ${
        scrolled ? "border-b border-white/5 bg-[#090610]/70 backdrop-blur-xl" : "border-b border-transparent bg-[#090610]"
      }`}
    >
      <div className="container-o flex h-[72px] items-center justify-between md:h-[100px]">
        <Link to="/" data-testid="header-logo-link" aria-label="Orderly home">
          <img src="/images/orderly-logo.svg" alt="Orderly" className="h-[24px] w-auto md:h-[28px]" />
        </Link>

        <nav className="hidden items-center gap-2 lg:flex" data-testid="desktop-nav">
          {HEADER_NAV.map((item) =>
            item.groups ? (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setOpen(item.label)}
                onMouseLeave={() => setOpen(null)}
              >
                <button
                  type="button"
                  data-testid={`nav-${slug(item.label)}`}
                  aria-expanded={open === item.label}
                  onClick={() => setOpen(open === item.label ? null : item.label)}
                  className="flex items-center gap-1 px-5 py-3 font-display text-[17px] font-medium tracking-wide text-white/90 transition-colors hover:text-[#9c75ff]"
                >
                  {item.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open === item.label ? "rotate-180" : ""}`} />
                </button>
                {open === item.label && <Dropdown item={item} />}
              </div>
            ) : (
              <SmartLink
                key={item.label}
                href={item.href}
                data-testid={`nav-${slug(item.label)}`}
                className="px-5 py-3 font-display text-[17px] font-medium tracking-wide text-white/90 transition-colors hover:text-[#9c75ff]"
              >
                {item.label}
              </SmartLink>
            )
          )}
        </nav>

        <div className="flex items-center gap-3">
          <DrainerButton />
          <button
            type="button"
            data-testid="mobile-menu-toggle"
            aria-label={mobile ? "Close menu" : "Open menu"}
            onClick={() => {
              setMenuTop(ref.current.getBoundingClientRect().bottom);
              setMobile(!mobile);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/10 lg:hidden"
          >
            {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobile && <MobileMenu top={menuTop} onClose={() => setMobile(false)} />}
    </header>
  );
};