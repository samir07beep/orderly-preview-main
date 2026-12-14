import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Boxes, Download, ExternalLink, LayoutTemplate, Search } from "lucide-react";
import { useApi } from "@/hooks/useApi";
import { fmtInt } from "@/lib/format";
import { Box, ErrorNote, Loading, MockButton, Prose } from "@/components/site/Bits";
import { CopyButton } from "@/components/site/CopyButton";
import { WalletDialog } from "@/components/trade/WalletDialog";
import { useDemoWallet } from "@/components/site/DemoWallet";


const Cover = ({ p, h = 168 }) => (
  <div className="flex items-center justify-center overflow-hidden rounded-xl bg-[#1d1828]" style={{ height: h }}>
    {p.coverImages?.[0] ? <img src={p.coverImages[0]} alt="" className="h-full w-full object-cover" loading="lazy" /> : <Boxes className="h-8 w-8 text-white/30" />}
  </div>
);

const Tag = ({ children, tone }) => <span className={`rounded-full px-2.5 py-0.5 text-[11px] ${tone === "official" ? "bg-[#6700ce]/25 text-[#c5a8ff]" : "bg-white/[0.07] text-white/70"}`}>{children}</span>;

const Card = ({ p, i }) => (
  <Link to={`/marketplace/${p.id}`} data-testid={`mp-card-${i}`} className="flex flex-col rounded-2xl border border-white/10 bg-[#130e1d] p-4 transition-colors hover:border-[#6700ce]">
    <Cover p={p} />
    <h3 className="mt-4 break-words font-display text-[16px] font-semibold" data-testid={`mp-card-${i}-name`}>{p.name}</h3>
    <p className="mt-1 flex items-center gap-1.5 text-[12px] text-white/55"><span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#6700ce] text-[9px] font-bold">{(p.author || "?")[0].toUpperCase()}</span>{p.author}</p>
    <p className="mt-3 line-clamp-3 text-[13px] text-white/55">{p.description}</p>
    <div className="mt-3 flex flex-wrap gap-1.5"><Tag tone={p.isOfficial ? "official" : ""}>{p.isOfficial ? "Official" : "Community"}</Tag>{p.tags?.map((t) => <Tag key={t}>{t}</Tag>)}</div>
    <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-3 text-[12px]"><span className="text-white/50">{fmtInt(p.installs)} installs</span><span className="flex items-center gap-1 font-semibold">View <ArrowRight className="h-3.5 w-3.5" /></span></div>
  </Link>
);

const Chip = ({ on, onClick, children, testid }) => (
  <button type="button" onClick={onClick} data-testid={testid} aria-pressed={on} className={`rounded-full border px-3 py-1 text-[12px] ${on ? "border-[#6700ce] bg-[#6700ce]/20 text-white" : "border-white/10 text-white/60 hover:text-white"}`}>{children}</button>
);

export default function Marketplace() {
  const wallet = useDemoWallet();
  const [tag, setTag] = useState(null);
  const [source, setSource] = useState(null);
  const [q, setQ] = useState("");
  const params = { ...(tag ? { tag } : {}), ...(source ? { source } : {}), ...(q.trim() ? { q: q.trim() } : {}) };
  const { data, error, loading } = useApi("/marketplace/plugins", params);
  const all = useApi("/marketplace/plugins");
  const tags = all.data?.tags || [];
  return (
    <div className="container-o py-12 md:py-16" data-testid="marketplace-page">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="flex items-center gap-3 font-display text-[36px] font-bold md:text-[46px]">Builder Marketplace <span className="rounded-md bg-[#6700ce]/30 px-2 py-0.5 text-[12px] font-medium text-[#c5a8ff]">Beta</span></h1>
          <p className="mt-2 text-[15px] text-white/60">Discover and add modules or themes to customise your DEX. <Link to="/docs/build-on-omnichain/builder-marketplace/introduction" className="text-[#9c75ff]">Learn more</Link></p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={wallet} data-testid="mp-my-listings" className="rounded-full border border-white/20 px-4 py-2 text-[13px] hover:border-white">My listings</button>
          <button type="button" onClick={wallet} data-testid="mp-submit" className="rounded-full bg-[#6700ce] px-4 py-2 text-[13px] font-semibold">Submit</button>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
        <div className="flex gap-6 text-[15px]">
          <span className="-mb-px flex items-center gap-2 border-b-2 border-[#9c75ff] pb-3 font-semibold text-[#c5a8ff]" data-testid="mp-tab-modules"><Boxes className="h-4 w-4" /> Modules</span>
          <span className="flex items-center gap-2 pb-3 text-white/50"><LayoutTemplate className="h-4 w-4" /> Themes <span className="rounded bg-white/10 px-1.5 text-[10px]">Coming soon</span></span>
        </div>
        <label className="relative mb-3 w-full max-w-[300px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search modules, tags, or publishers" data-testid="mp-search" className="w-full rounded-lg border border-white/10 bg-[#130e1d] py-2 pl-9 pr-3 text-[13px] outline-none focus:border-[#6700ce]" />
        </label>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-6" data-testid="mp-filters">
          <div><p className="mb-3 text-[13px] font-semibold">Tags</p><div className="flex flex-wrap gap-2">{tags.map(([t, n]) => <Chip key={t} on={tag === t} onClick={() => setTag(tag === t ? null : t)} testid={`mp-tag-${t.toLowerCase().replace(/\s+/g, "-")}`}>{t} ({n})</Chip>)}</div></div>
          <div><p className="mb-3 text-[13px] font-semibold">Source</p><div className="flex gap-2">{[["official", "Official"], ["community", "Community"]].map(([k, l]) => <Chip key={k} on={source === k} onClick={() => setSource(source === k ? null : k)} testid={`mp-source-${k}`}>{l}</Chip>)}</div></div>
        </aside>
        <div className="min-w-0">
          {error ? <ErrorNote /> : loading ? <Loading h={300} /> : !data.items.length ? <Box className="px-6 py-12 text-center text-white/55" testid="mp-empty">No modules found</Box> : (
            <>
              <p className="mb-4 text-[12px] text-white/45" data-testid="mp-count">{data.items.length} module{data.items.length === 1 ? "" : "s"}{data.source === "seed" ? " · showing saved listings" : ""}</p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-testid="mp-grid">{data.items.map((p, i) => <Card key={p.id} p={p} i={i} />)}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export const MarketplaceDetail = () => {
  const { id } = useParams();
  const { data: p, error } = useApi(`/marketplace/plugins/${id}`);
  const [wallet, setWallet] = useState(false);
  return (
    <div className="container-o py-10 md:py-14" data-testid="marketplace-detail-page">
      <Link to="/marketplace" data-testid="mp-back" className="mb-6 inline-flex items-center gap-2 text-[13px] text-white/60 hover:text-white"><ArrowLeft className="h-4 w-4" /> Builder Marketplace</Link>
      {error ? (error === 404 ? <Box className="px-6 py-16 text-center text-white/70" testid="mp-not-found">Module not found</Box> : <ErrorNote />) : !p ? <Loading h={300} /> : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <h1 className="break-words font-display text-[30px] font-bold md:text-[38px]" data-testid="mp-detail-name">{p.name}</h1>
            <p className="mt-2 text-[14px] text-white/55">by {p.author} · v{p.version}</p>
            <p className="mt-4 text-[15px] text-white/70">{p.description}</p>
            <div className="mt-4 flex flex-wrap gap-1.5"><Tag tone={p.isOfficial ? "official" : ""}>{p.isOfficial ? "Official" : "Community"}</Tag>{p.tags?.map((t) => <Tag key={t}>{t}</Tag>)}</div>
            {p.coverImages?.length > 0 && <div className="mt-6 grid gap-3 sm:grid-cols-2">{p.coverImages.slice(0, 4).map((src) => <img key={src} src={src} alt="" className="w-full rounded-xl border border-white/10" />)}</div>}
            <Box className="mt-8 p-6" testid="mp-readme"><Prose html={p.readme_html || "<p>No README provided.</p>"} /></Box>
          </div>
          <aside className="min-w-0">
            <Box className="space-y-4 p-6 lg:sticky lg:top-28" testid="mp-detail-side">
              <div className="grid grid-cols-2 gap-4 text-[13px]">
                <div><p className="text-white/50">Installs</p><p className="font-display text-[22px] font-bold" data-testid="mp-detail-installs">{fmtInt(p.installs)}</p></div>
                <div><p className="text-white/50">Downloads</p><p className="font-display text-[22px] font-bold">{fmtInt(p.downloads)}</p></div>
              </div>
              {p.npmName && <div className="flex items-center gap-2 rounded-lg bg-black/40 px-3 py-2 font-mono text-[12px]"><Download className="h-3.5 w-3.5 shrink-0 text-white/50" /><span className="min-w-0 flex-1 truncate">npm i {p.npmName}</span><CopyButton text={`npm i ${p.npmName}`} testid="mp-copy-install" /></div>}
              <dl className="space-y-1.5 text-[13px]">
                <div className="flex justify-between gap-3"><dt className="text-white/50">Orderly SDK</dt><dd>{p.orderlyVersion || "—"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/50">License</dt><dd>{p.license || "—"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/50">Updated</dt><dd>{p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : "—"}</dd></div>
              </dl>
              <MockButton onClick={() => setWallet(true)} testid="mp-add-to-dex" className="w-full">Add to my DEX</MockButton>
              {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" data-testid="mp-repo" className="flex items-center justify-center gap-1.5 text-[13px] text-[#9c75ff]">View repository <ExternalLink className="h-3.5 w-3.5" /></a>}
            </Box>
          </aside>
        </div>
      )}
      <WalletDialog open={wallet} onOpenChange={setWallet} />
    </div>
  );
};
