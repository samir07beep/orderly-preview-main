import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { api } from "@/lib/api";

export const DocsSearch = ({ open, onClose }) => {
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const input = useRef(null);

  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 30); else { setQ(""); setRes(null); } }, [open]);
  useEffect(() => {
    if (!q.trim()) { setRes(null); return undefined; }
    setBusy(true);
    const t = setTimeout(() => {
      api.get("/docs/search", { params: { q: q.trim() } })
        .then((r) => setRes(r.data.results)).catch(() => setRes([])).finally(() => setBusy(false));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 px-3 pt-[10vh] backdrop-blur-sm" onMouseDown={onClose} data-testid="docs-search-dialog">
      <div className="w-full max-w-[640px] overflow-hidden rounded-2xl border border-white/10 bg-[#15111f] shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-white/10 px-4">
          <Search className="h-4 w-4 text-white/40" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the docs…" data-testid="docs-search-input" className="h-14 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/35" />
          <button type="button" onClick={onClose} aria-label="Close search" data-testid="docs-search-close" className="text-white/50 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2" data-testid="docs-search-results">
          {!q.trim() ? <p className="px-3 py-6 text-center text-[13px] text-white/40">Type to search titles and content</p>
            : res === null || (busy && !res.length) ? <p className="px-3 py-6 text-center text-[13px] text-white/40">Searching…</p>
            : !res.length ? <p className="px-3 py-6 text-center text-[14px] text-white/60" data-testid="docs-search-empty">No results found</p>
            : res.map((r, i) => (
              <Link key={r.path} to={`/docs${r.path}`} onClick={onClose} data-testid={`docs-search-result-${i}`} className="block rounded-xl px-3 py-2.5 hover:bg-white/[0.05]">
                <p className="text-[11px] text-[#9c75ff]">{[r.tab, r.group].filter(Boolean).join(" › ")}</p>
                <p className="text-[14px] font-semibold text-white">{r.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[12px] text-white/50">{r.snippet}</p>
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
};
