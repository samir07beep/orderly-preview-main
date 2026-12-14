import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric", timeZone: "UTC" });

export const CategoryPill = ({ children }) => (
  <span className="rounded-[6px] bg-[#3f0086]/70 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#d9c6ff]">{children}</span>
);

export const ArticleCard = ({ a }) => (
  <Link
    to={`/blog/${a.slug}`}
    data-testid={`article-card-${a.slug}`}
    className="group flex h-full flex-col overflow-hidden rounded-[16px] bg-[#130e1d] transition-transform duration-300 hover:-translate-y-1"
  >
    <div className="aspect-[16/9] overflow-hidden bg-[#221e30]">
      {a.cover_image && (
        <img src={a.cover_image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      )}
    </div>
    <div className="flex flex-1 flex-col p-5">
      <div className="flex items-center gap-3">
        <CategoryPill>{a.category}</CategoryPill>
        <span className="font-mono text-[12px] text-white/50" data-testid="article-meta-date">{fmtDate(a.published_at)}</span>
      </div>
      <h3 className="mt-4 font-display text-[19px] font-bold leading-[1.3]" data-testid="article-meta-title">{a.title}</h3>
      <p className="mt-2 line-clamp-2 text-[14px] leading-[1.6] text-white/55">{a.summary}</p>
      <div className="mt-auto flex items-center justify-between pt-6">
        <span className="font-mono text-[12px] text-white/45" data-testid="article-meta-read-time">{a.read_time} min read</span>
        <span className="flex items-center gap-1 font-display text-[14px] font-semibold text-white/80 transition-colors group-hover:text-[#9c75ff]">
          Read more <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  </Link>
);
