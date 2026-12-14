import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { api } from "@/lib/api";
import { CategoryPill, fmtDate } from "@/components/blog/ArticleCard";

export const FeaturedCarousel = () => {
  const [items, setItems] = useState(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    api.get("/blog/featured").then((r) => setItems(r.data)).catch(() => setItems([]));
  }, []);

  if (items === null) return <div className="skeleton-o mx-auto mt-12 h-[260px] max-w-[890px]" data-testid="blog-featured-skeleton" />;
  if (!items.length) return null;
  const a = items[i];
  const go = (d) => setI((i + d + items.length) % items.length);

  return (
    <section data-testid="blog-featured" className="relative mx-auto mt-12 max-w-[940px]">
      <div className="flex items-center gap-3 md:gap-5">
        <button type="button" onClick={() => go(-1)} aria-label="Previous featured" data-testid="blog-featured-prev" className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#221e30] hover:bg-[#6700ce] md:flex">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div key={a.slug} className="rise grid flex-1 items-center gap-6 md:grid-cols-[1.05fr_1fr] md:gap-7">
          <Link to={`/blog/${a.slug}`} className="relative block overflow-hidden rounded-[8px]">
            <img src={a.cover_image} alt="" className="aspect-[16/9] w-full object-cover" />
            <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-[4px] border border-white/30 bg-[#090610]/60 px-2.5 py-1 font-mono text-[11px] tracking-[0.08em] backdrop-blur">
              <Star className="h-3 w-3 fill-white" /> FEATURED
            </span>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <CategoryPill>{a.category}</CategoryPill>
              <span className="font-mono text-[12px] text-white/50">{fmtDate(a.published_at)}</span>
            </div>
            <h2 data-testid="blog-featured-title" className="mt-4 font-display text-[24px] font-bold leading-[1.2] md:text-[28px]">{a.title}</h2>
            <p className="mt-3 text-[14px] leading-[1.6] text-white/55">{a.summary}</p>
            <div className="mt-6 flex items-center gap-4">
              <Link to={`/blog/${a.slug}`} data-testid="blog-featured-read" className="btn-outline rounded-full px-5 py-2.5 font-display text-[14px] font-semibold">
                Read article
              </Link>
              <span className="font-mono text-[12px] text-white/45">{a.read_time} min read</span>
            </div>
          </div>
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next featured" data-testid="blog-featured-next" className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#221e30] hover:bg-[#6700ce] md:flex">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-5 flex justify-center gap-1.5">
        {items.map((x, k) => (
          <button
            key={x.slug}
            type="button"
            aria-label={`Featured ${k + 1}`}
            data-testid={`blog-featured-dot-${k}`}
            onClick={() => setI(k)}
            className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${k === i ? "w-7 bg-[#6700ce]" : "w-1.5 bg-white/30"}`}
          />
        ))}
      </div>
    </section>
  );
};
