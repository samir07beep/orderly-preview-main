import { useEffect, useState } from "react";
import { CalendarDays, Search, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const TABS = [
  { label: "All", value: "ALL" },
  { label: "Official", value: "ORDERLY" },
  { label: "Community", value: "BUILDER" },
];

const day = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const range = (c) => (c.starts_at ? `${day(c.starts_at)} – ${c.ends_at ? day(c.ends_at) : "Ongoing"} UTC` : "");
const status = (c) => {
  const now = Date.now();
  if (c.starts_at && new Date(c.starts_at) > now) return ["Upcoming", "text-[#fbbf24]"];
  if (c.ends_at && new Date(c.ends_at) < now) return ["Ended", "text-white/40"];
  return ["Live", "text-[#1DF6B5]"];
};

const Avatar = ({ c }) => {
  const [bad, setBad] = useState(false);
  const src = c.publisher === "ORDERLY" ? "/images/campaigns/orderly.png" : c.author.logo;
  return src && !bad ? (
    <img src={src} alt="" onError={() => setBad(true)} className="h-8 w-8 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3f0086] text-[12px] font-bold">{(c.author.name || "?")[0]}</span>
  );
};

const CampaignCard = ({ c, onOpen }) => {
  const [label, cls] = status(c);
  return (
    <article data-testid={`campaign-card-${c.slug}`} className="flex flex-col rounded-[24px] bg-[#130e1d] p-7 transition-transform duration-300 hover:-translate-y-1">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2.5"><Avatar c={c} /><span className="truncate font-display text-[16px] font-semibold">{c.publisher === "ORDERLY" ? "Orderly" : c.author.name}</span></span>
        <span className={`rounded-lg px-2 py-0.5 text-[12px] ${c.publisher === "ORDERLY" ? "bg-[#9C75FF]/10 text-[#B892FF]" : "bg-white/[.06] text-white/55"}`} data-testid="campaign-type">
          {c.publisher === "ORDERLY" ? "Official" : "Community"}
        </span>
      </div>
      <div className="mt-8 flex flex-1 items-start gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[21px] font-semibold leading-[1.25]">{c.title}</h3>
          <p className="mt-2 line-clamp-2 text-[14px] text-white/50">{(c.summary || "").replace(/^#+\s*/, "")}</p>
        </div>
        {c.cover_url && <img src={c.cover_url} alt="" className="h-[88px] w-[88px] shrink-0 rounded-[10px] object-cover" />}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
        <span className="flex items-center gap-2 text-[13px] text-white/55"><CalendarDays className="h-4 w-4" />{range(c)} <span className={`ml-1 font-mono text-[11px] uppercase ${cls}`}>{label}</span></span>
        <button type="button" onClick={() => onOpen(c.slug)} data-testid={`campaign-view-${c.slug}`} className="btn-primary rounded-full px-5 py-1.5 text-[14px] font-semibold">View</button>
      </div>
    </article>
  );
};

const CampaignDialog = ({ slug, onClose }) => {
  const [d, setD] = useState(null);
  useEffect(() => {
    setD(null);
    if (slug) api.get(`/campaigns/${slug}`).then((r) => setD(r.data)).catch(() => setD({ error: true }));
  }, [slug]);
  return (
    <Dialog open={!!slug} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-testid="campaign-dialog" className="max-h-[88vh] max-w-[760px] overflow-y-auto rounded-[24px] border-white/10 bg-[#130e1d] text-white">
        <DialogTitle className="font-display text-[26px] font-bold">{d?.title || "Campaign"}</DialogTitle>
        <DialogDescription className="text-white/55">{d && !d.error ? range(d) : ""}</DialogDescription>
        {!d && <span className="skeleton-o block h-40 w-full" />}
        {d?.error && <p className="text-white/60">This campaign could not be loaded.</p>}
        {d?.cover_url && <img src={d.cover_url} alt="" className="h-auto w-full rounded-[14px]" />}
        {d?.html && <div className="article-body text-[15px]" dangerouslySetInnerHTML={{ __html: d.html }} />}
        {d?.cta_url && <a href={d.cta_url} target="_blank" rel="noopener noreferrer" className="btn-primary w-fit rounded-full px-6 py-3 font-semibold">Join campaign</a>}
      </DialogContent>
    </Dialog>
  );
};

export default function Campaigns() {
  const [tab, setTab] = useState("ALL");
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    let alive = true;
    setRes(null);
    const t = setTimeout(() => {
      api.get("/campaigns", { params: { publisher: tab, q } }).then((r) => alive && setRes(r.data)).catch(() => alive && setRes({ items: [], counts: {} }));
    }, q ? 300 : 0);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [tab, q]);

  return (
    <div data-testid="campaigns-page" className="container-o py-14 md:py-20">
      <div className="text-center">
        <h1 data-testid="campaigns-heading" className="flex items-center justify-center gap-2 font-mono text-[12px] uppercase tracking-[0.2em] text-[#9c75ff]"><Trophy className="h-4 w-4" />Campaigns</h1>
        <label className="mx-auto mt-6 flex max-w-[480px] items-center gap-3 rounded-full bg-[#221e30] px-5 py-3 focus-within:ring-1 focus-within:ring-[#9c75ff]">
          <Search className="h-4 w-4 text-white/45" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search campaigns..." data-testid="campaigns-search-input" className="w-full bg-transparent text-[14px] placeholder:text-white/40 focus:outline-none" />
        </label>
      </div>
      <div className="mt-14 flex justify-center gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t.value} type="button" role="tab" aria-selected={tab === t.value} data-testid={`campaigns-tab-${t.label.toLowerCase()}`} onClick={() => setTab(t.value)}
            className={`rounded-full px-5 py-2.5 text-[14px] font-medium transition-colors ${tab === t.value ? "bg-[#6700ce]" : "bg-[#221e30] hover:bg-[#2d2740]"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="mx-auto mt-8 grid max-w-[1000px] gap-6 md:grid-cols-2" data-testid="campaigns-grid">
        {!res && <p className="col-span-full py-16 text-center text-white/55" role="status">Loading campaigns</p>}
        {res && res.items.length === 0 && (
          <div className="col-span-full flex flex-col items-center py-16 text-center" data-testid="campaigns-empty">
            <Trophy className="mb-4 h-6 w-6 text-white/35" />
            <h3 className="font-display text-[17px]">{q ? `No results for “${q}”` : "No campaigns yet"}</h3>
            <p className="mt-2 max-w-xs text-[14px] text-white/55">{q ? "Try a different campaign name, organizer, or keyword." : "Check back soon for new opportunities from the ecosystem."}</p>
          </div>
        )}
        {res?.items.map((c) => <CampaignCard key={c.slug} c={c} onOpen={setOpen} />)}
      </div>
      <CampaignDialog slug={open} onClose={() => setOpen(null)} />
    </div>
  );
}
