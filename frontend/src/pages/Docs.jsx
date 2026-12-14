import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Menu, Search, X } from "lucide-react";
import { api } from "@/lib/api";
import { DocsSearch } from "@/components/docs/DocsSearch";
import { DocsSidebar, DocsToc } from "@/components/docs/DocsNav";

let navCache = null;

const useNav = () => {
  const [nav, setNav] = useState(navCache);
  useEffect(() => {
    if (navCache) return;
    api.get("/docs/nav").then((r) => { navCache = r.data; setNav(r.data); }).catch(() => setNav([]));
  }, []);
  return nav;
};

const Prose = ({ html, onNavigate }) => {
  const ref = useRef(null);
  const onClick = (e) => {
    const copy = e.target.closest(".doc-copy");
    if (copy) {
      const code = copy.closest(".doc-code")?.querySelector("pre")?.innerText || "";
      navigator.clipboard?.writeText(code).catch(() => {});
      copy.textContent = "Copied";
      setTimeout(() => { copy.textContent = "Copy"; }, 1500);
      return;
    }
    const tab = e.target.closest(".doc-tab-btn");
    if (tab) {
      const box = tab.closest(".doc-tabs");
      box.querySelectorAll(":scope > .doc-tab-bar > .doc-tab-btn").forEach((b) => b.classList.toggle("active", b === tab));
      box.querySelectorAll(":scope > .doc-tab-pane").forEach((p) => p.classList.toggle("active", p.dataset.idx === tab.dataset.idx));
      return;
    }
    const a = e.target.closest("a");
    const href = a?.getAttribute("href");
    if (href && href.startsWith("/") && !a.target && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onNavigate(href);
    }
  };
  return <article ref={ref} onClick={onClick} className="docs-prose" data-testid="docs-content" dangerouslySetInnerHTML={{ __html: html }} />;
};

const NotFound = () => (
  <div className="py-24 text-center" data-testid="docs-not-found">
    <p className="font-display text-[56px] font-bold text-[#9c75ff]">404</p>
    <h1 className="mt-2 font-display text-[28px] font-bold">Page not found</h1>
    <p className="mt-2 text-white/55">This docs page does not exist.</p>
    <Link to="/docs/home" data-testid="docs-not-found-home" className="mt-6 inline-flex rounded-full bg-[#6700ce] px-5 py-2.5 text-[14px] font-semibold">Go to docs home</Link>
  </div>
);

export default function Docs() {
  const loc = useLocation();
  const navTo = useNavigate();
  const path = loc.pathname.replace(/^\/docs/, "").replace(/\/$/, "") || "";
  const nav = useNav();
  const [page, setPage] = useState(null);
  const [err, setErr] = useState(null);
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (!path) return undefined;
    let alive = true;
    setErr(null);
    api.get("/docs/page", { params: { path } })
      .then((r) => { if (alive) { setPage(r.data); if (!loc.hash) window.scrollTo(0, 0); } })
      .catch((e) => alive && setErr(e.response?.status === 404 ? 404 : "error"));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useEffect(() => {
    if (!page || !loc.hash) return;
    const el = document.getElementById(decodeURIComponent(loc.hash.slice(1)));
    if (el) setTimeout(() => el.scrollIntoView(), 50);
  }, [page, loc.hash]);

  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  useEffect(() => {
    if (!page?.toc?.length) return undefined;
    const els = page.toc.map((t) => document.getElementById(t.id)).filter(Boolean);
    const io = new IntersectionObserver((ents) => { const v = ents.find((x) => x.isIntersecting); if (v) setActive(v.target.id); }, { rootMargin: "-120px 0px -70% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [page]);

  const current = page && page.path === path ? page : null;
  const tab = useMemo(() => {
    if (!nav?.length) return null;
    return nav.find((t) => t.tab === current?.tab) || nav.find((t) => t.groups.some((g) => g.pages.some((p) => p.path === path))) || nav[0];
  }, [nav, current, path]);
  const go = useCallback((href) => navTo(href), [navTo]);

  if (!path) return <Navigate to="/docs/home" replace />;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0b0910] text-white" data-testid="docs-page">
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0b0910]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-4 md:px-6">
          <button type="button" onClick={() => setMenu(!menu)} aria-label="Docs menu" data-testid="docs-menu-toggle" className="rounded-md border border-white/10 p-1.5 lg:hidden">{menu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}</button>
          <Link to="/" data-testid="docs-logo" className="flex shrink-0 items-center gap-2"><img src="/images/orderly-logo.svg" alt="Orderly" className="h-6" /><span className="hidden rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] text-white/70 sm:inline">Docs</span></Link>
          <button type="button" onClick={() => setSearch(true)} data-testid="docs-search-open" className="ml-auto flex h-9 min-w-0 w-full max-w-[340px] items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-[13px] text-white/45 hover:border-white/25 md:ml-6 md:mr-auto">
            <Search className="h-4 w-4" /> <span className="flex-1 text-left">Search…</span><kbd className="hidden rounded bg-white/10 px-1.5 text-[11px] sm:inline">Ctrl K</kbd>
          </button>
          <a href="https://discord.com/invite/orderlynetwork" target="_blank" rel="noopener noreferrer" className="hidden text-[13px] text-white/60 hover:text-white md:block">Support</a>
          <Link to="/onboarding" data-testid="docs-get-started" className="hidden rounded-full bg-[#6700ce] px-4 py-1.5 text-[13px] font-semibold md:block">Get started</Link>
        </div>
        <div className="no-scrollbar mx-auto flex max-w-[1440px] gap-5 overflow-x-auto px-4 text-[13.5px] md:px-6" data-testid="docs-tabs">
          {(nav || []).map((t) => (
            <Link key={t.tab} to={`/docs${t.href}`} data-testid={`docs-tab-${t.tab.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} aria-current={tab?.tab === t.tab ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap border-b-2 py-2.5 ${tab?.tab === t.tab ? "border-[#9c75ff] font-semibold text-white" : "border-transparent text-white/55 hover:text-white"}`}>{t.tab}</Link>
          ))}
        </div>
      </header>

      {menu && (
        <div className="fixed inset-x-0 bottom-0 top-[98px] z-40 overflow-y-auto bg-[#0b0910] px-4 pt-6 lg:hidden" data-testid="docs-mobile-menu">
          <DocsSidebar tab={tab} path={path} onNavigate={() => setMenu(false)} />
        </div>
      )}

      <div className="mx-auto flex max-w-[1440px] gap-10 px-4 md:px-6">
        <aside className="sticky top-[98px] hidden h-[calc(100vh-98px)] w-[260px] shrink-0 overflow-y-auto pt-8 lg:block">
          <DocsSidebar tab={tab} path={path} />
        </aside>
        <main className="min-w-0 flex-1 pb-20 pt-8">
          {err === 404 ? <NotFound /> : err ? <p className="py-24 text-center text-white/60" data-testid="docs-error">Docs unavailable, please try again</p> : !current ? (
            <div className="space-y-4" data-testid="docs-loading"><div className="h-4 w-40 animate-pulse rounded bg-white/10" /><div className="h-9 w-2/3 animate-pulse rounded bg-white/10" /><div className="h-40 animate-pulse rounded-xl bg-white/5" /></div>
          ) : (
            <div className="mx-auto max-w-[780px]">
              {current.group && <p className="mb-2 text-[13px] font-semibold text-[#9c75ff]" data-testid="docs-breadcrumb">{current.group}</p>}
              <h1 className="font-display text-[30px] font-bold leading-tight md:text-[38px]" data-testid="docs-title">{current.title}</h1>
              {current.description && <p className="mt-2 text-[16px] text-white/60" data-testid="docs-description">{current.description}</p>}
              <div className="mt-8"><Prose html={current.html} onNavigate={go} /></div>
              <div className="mt-14 grid gap-3 border-t border-white/[0.07] pt-6 sm:grid-cols-2" data-testid="docs-pager">
                {current.prev ? <Link to={`/docs${current.prev.path}`} data-testid="docs-prev" className="rounded-xl border border-white/10 p-4 hover:border-[#9c75ff]"><span className="flex items-center gap-1 text-[12px] text-white/45"><ArrowLeft className="h-3 w-3" /> Previous</span><span className="mt-1 block font-semibold">{current.prev.title}</span></Link> : <span />}
                {current.next && <Link to={`/docs${current.next.path}`} data-testid="docs-next" className="rounded-xl border border-white/10 p-4 text-right hover:border-[#9c75ff]"><span className="flex items-center justify-end gap-1 text-[12px] text-white/45">Next <ArrowRight className="h-3 w-3" /></span><span className="mt-1 block font-semibold">{current.next.title}</span></Link>}
              </div>
              <p className="mt-6 text-[12px] text-white/35" data-testid="docs-attribution">Documentation content © Orderly Network, mirrored from its public docs.</p>
            </div>
          )}
        </main>
        <aside className="sticky top-[98px] hidden h-[calc(100vh-98px)] w-[220px] shrink-0 overflow-y-auto pt-8 xl:block">
          {current && <DocsToc toc={current.toc} active={active} />}
        </aside>
      </div>
      <DocsSearch open={search} onClose={() => setSearch(false)} />
    </div>
  );
}
