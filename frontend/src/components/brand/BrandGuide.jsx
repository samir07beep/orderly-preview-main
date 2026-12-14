import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, useParams } from "react-router-dom";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import PAGES from "@/data/brand.json";

const NAV = [["", "Overview"], ...PAGES.map((p) => [p.slug, p.title])];

export const BrandLayout = () => (
  <div className="container-o grid gap-10 py-12 lg:grid-cols-[220px_1fr]" data-testid="brand-shell">
    <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:self-start" data-testid="brand-side-nav">
      <p className="hidden px-3 pb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/40 lg:block">Brand guidelines</p>
      {NAV.map(([slug, label]) => (
        <NavLink key={slug || "overview"} to={`/brand${slug ? `/${slug}` : ""}`} end data-testid={`brand-nav-${slug || "overview"}`}
          className={({ isActive }) => `shrink-0 rounded-lg px-3 py-2 text-[14px] transition-colors ${isActive ? "bg-white/10 font-semibold text-white" : "text-white/60 hover:text-white"}`}>{label}</NavLink>
      ))}
    </nav>
    <div className="min-w-0"><Outlet /></div>
  </div>
);

const Swatch = ({ s }) => {
  const [ok, setOk] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(s.hex).catch(() => {}); setOk(true); setTimeout(() => setOk(false), 1500); };
  return (
    <button type="button" onClick={copy} data-testid={`brand-swatch-${s.hex.slice(1).toLowerCase()}`} className="group overflow-hidden rounded-2xl border border-white/10 text-left transition-transform hover:-translate-y-0.5">
      <span className="block h-24" style={{ background: s.hex }} />
      <span className="block bg-white/[0.03] p-3 text-[12px]">
        <span className="flex items-center justify-between font-semibold text-white">{s.name}{ok ? <span className="flex items-center gap-1 text-[#1DF6B5]"><Check className="h-3 w-3" />Copied</span> : <Copy className="h-3 w-3 text-white/40 group-hover:text-white" />}</span>
        <span className="mt-1 block font-mono text-white/55">{s.hex}</span>
        {s.rgb && <span className="block font-mono text-white/40">RGB {s.rgb.r} {s.rgb.g} {s.rgb.b}</span>}
        {s.cmyk && <span className="block font-mono text-white/40">CMYK {s.cmyk.c} {s.cmyk.m} {s.cmyk.y} {s.cmyk.k}</span>}
      </span>
    </button>
  );
};

const Media = ({ m, i }) => (
  <figure className={`overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] ${m.k === "video" ? "md:col-span-2" : ""}`} data-testid={`brand-media-${i}`}>
    {m.k === "video"
      ? <video src={m.url} autoPlay muted loop playsInline className="w-full" data-testid={`brand-video-${i}`} />
      : <img src={m.url} alt={m.name.replace(/\.\w+$/, "")} loading="lazy" className="w-full object-contain" />}
    {m.dont && <figcaption className="border-t border-white/10 px-3 py-2 text-[12px] text-[#ff5c8a]">Don't</figcaption>}
  </figure>
);

export const BrandGuidePage = () => {
  const { slug } = useParams();
  const p = PAGES.find((x) => x.slug === slug);
  if (!p) return <Navigate to="/brand" replace />;
  return (
    <article data-testid={`brand-page-${p.slug}`}>
      <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#9c75ff]">Brand guidelines</p>
      <h1 className="rise mt-2 font-display text-[40px] font-bold md:text-[64px]">{p.title}</h1>
      <p className="mt-3 max-w-[640px] text-white/60">{p.desc}</p>
      {p.downloads.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2" data-testid="brand-page-downloads">
          {p.downloads.map((d) => <a key={d.url} href={d.url} download data-testid={`brand-dl-${d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-[13px] hover:border-white"><Download className="h-3.5 w-3.5" />{d.name}</a>)}
        </div>
      )}
      {p.swatches.length > 0 && <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-testid="brand-swatches">{p.swatches.map((s) => <Swatch key={s.hex + s.name} s={s} />)}</div>}
      {p.media.length > 0 && <div className="mt-10 grid gap-4 md:grid-cols-2" data-testid="brand-media">{p.media.map((m, i) => <Media key={m.url} m={m} i={i} />)}</div>}
      {p.slug === "mascot" && (
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6" data-testid="brand-mascot-official">
          <p className="text-white/70">The mascot artwork, stickers and plushies are published in Orderly's official brand guidelines.</p>
          <a href="https://orderly.network/brand" target="_blank" rel="noopener noreferrer" data-testid="brand-mascot-link" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#6700ce] px-5 py-2.5 text-[14px] font-semibold">Open official mascot guidelines <ExternalLink className="h-3.5 w-3.5" /></a>
        </div>
      )}
      <div className="mt-12 flex justify-between border-t border-white/10 pt-6 text-[14px]">
        {(() => { const i = PAGES.indexOf(p); return <>
          {i > 0 ? <Link to={`/brand/${PAGES[i - 1].slug}`} data-testid="brand-prev" className="text-white/60 hover:text-white">← {PAGES[i - 1].title}</Link> : <Link to="/brand" data-testid="brand-prev" className="text-white/60 hover:text-white">← Overview</Link>}
          {i < PAGES.length - 1 && <Link to={`/brand/${PAGES[i + 1].slug}`} data-testid="brand-next" className="text-white/60 hover:text-white">{PAGES[i + 1].title} →</Link>}
        </>; })()}
      </div>
    </article>
  );
};
