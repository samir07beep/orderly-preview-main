import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const METHOD = { GET: "text-[#1DF6B5]", POST: "text-[#82aaff]", PUT: "text-[#f5b83d]", DELETE: "text-[#FF6390]" };

export const DocsSidebar = ({ tab, path, onNavigate }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current?.querySelector('[aria-current="page"]');
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [path, tab]);
  if (!tab) return null;
  return (
    <nav ref={ref} className="space-y-6 pb-10" data-testid="docs-sidebar" aria-label={`${tab.tab} navigation`}>
      {tab.groups.map((g) => (
        <div key={g.group}>
          <p className="mb-2 px-3 text-[12px] font-semibold uppercase tracking-[0.06em] text-white/90">{g.group}</p>
          <ul className="space-y-0.5 border-l border-white/[0.07]">
            {g.pages.map((p) => {
              const on = p.path === path;
              return (
                <li key={p.path}>
                  <Link to={`/docs${p.path}`} onClick={onNavigate} aria-current={on ? "page" : undefined} data-testid={`docs-nav-${p.path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}`}
                    className={`-ml-px flex items-start gap-2 border-l px-3 py-1.5 text-[13.5px] leading-snug transition-colors ${on ? "border-[#9c75ff] font-medium text-[#c5a8ff]" : "border-transparent text-white/55 hover:border-white/30 hover:text-white"}`}>
                    {p.method && <span className={`mt-[3px] shrink-0 font-mono text-[9.5px] font-bold ${METHOD[p.method] || "text-white/50"}`}>{p.method === "DELETE" ? "DEL" : p.method}</span>}
                    <span>{p.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

export const DocsToc = ({ toc, active }) =>
  toc?.length ? (
    <nav className="space-y-1.5 text-[13px]" data-testid="docs-toc" aria-label="On this page">
      <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.06em] text-white/80">On this page</p>
      {toc.map((t) => (
        <a key={t.id} href={`#${t.id}`} data-testid={`docs-toc-${t.id}`} className={`block leading-snug transition-colors ${t.level === 3 ? "pl-3" : ""} ${active === t.id ? "text-[#c5a8ff]" : "text-white/50 hover:text-white"}`}>{t.text}</a>
      ))}
    </nav>
  ) : null;
