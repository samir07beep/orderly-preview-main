import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { api } from "@/lib/api";
import { slug } from "@/lib/links";
import { Pagination } from "@/components/site/Pagination";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { FeaturedCarousel } from "@/components/blog/FeaturedCarousel";

const CATS = ["All", "Announcements", "Product", "Educational", "Thought-Leadership", "Ecosystem Spotlight", "Updates"];

export default function Blog() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "All";
  const page = Number(params.get("page")) || 1;
  const q = params.get("q") || "";
  const [search, setSearch] = useState(q);
  const [res, setRes] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    setRes(null);
    setError(false);
    api
      .get("/blog/articles", { params: { category, page, page_size: 6, q } })
      .then((r) => alive && setRes(r.data))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [category, page, q]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== q) update({ q: search, page: 1 });
    }, 350);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (next) => {
    const merged = { category, page, q, ...next };
    const p = {};
    if (merged.category !== "All") p.category = merged.category;
    if (merged.page > 1) p.page = String(merged.page);
    if (merged.q) p.q = merged.q;
    setParams(p);
  };

  const goPage = (n) => {
    update({ page: n });
    document.getElementById("blog-list")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div data-testid="blog-page" className="container-o py-12 md:py-20">
      <div className="text-center">
        <h1 className="rise font-display text-[56px] font-bold tracking-[-0.02em] md:text-[72px]">Blog</h1>
        <p className="rise mt-3 text-[16px] text-white/60 md:text-[18px]" style={{ animationDelay: "100ms" }}>
          Insights, updates, and deep dives from the Orderly team.
        </p>
        <label className="mx-auto mt-8 flex max-w-[480px] items-center gap-3 rounded-full bg-[#221e30] px-5 py-3 focus-within:ring-1 focus-within:ring-[#9c75ff]">
          <Search className="h-4 w-4 text-white/45" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            data-testid="blog-search-input"
            className="w-full bg-transparent text-[14px] placeholder:text-white/40 focus:outline-none"
          />
        </label>
      </div>

      <FeaturedCarousel />

      <div id="blog-list" className="no-scrollbar -mx-5 mt-12 flex gap-2.5 overflow-x-auto px-5 pb-2 lg:justify-center" role="tablist">
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={category === c}
            data-testid={`blog-tab-${slug(c)}`}
            onClick={() => update({ category: c, page: 1 })}
            className={`shrink-0 rounded-full px-[18px] py-2.5 font-display text-[14px] font-medium transition-colors duration-200 ${category === c ? "bg-[#6700ce]" : "bg-[#221e30] hover:bg-[#2d2740]"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-10 grid max-w-[1120px] gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="blog-grid">
        {error && <p className="col-span-full py-16 text-center text-white/55">Articles are unavailable right now.</p>}
        {!error && !res && Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton-o h-[420px] rounded-[16px]" data-testid="article-skeleton" />)}
        {res && res.items.length === 0 && (
          <p className="col-span-full py-16 text-center font-display text-[18px] text-white/55" data-testid="blog-empty">No articles yet</p>
        )}
        {res && res.items.map((a) => <ArticleCard key={a.slug} a={a} />)}
      </div>
      {res && <Pagination page={page} pages={res.pages} onChange={goPage} testid="blog-pagination" />}
    </div>
  );
}
