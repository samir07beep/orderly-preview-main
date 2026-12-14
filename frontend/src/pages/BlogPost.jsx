import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { api } from "@/lib/api";
import { ArticleCard, CategoryPill, fmtDate } from "@/components/blog/ArticleCard";

const BackLink = ({ testid = "article-back-link" }) => (
  <Link to="/blog" data-testid={testid} className="inline-flex items-center gap-1.5 text-[14px] text-white/65 transition-colors hover:text-white">
    <ChevronLeft className="h-4 w-4" /> Back to Blog
  </Link>
);

const NotFound = () => (
  <div data-testid="article-not-found" className="container-o py-28 text-center md:py-40">
    <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#9c75ff]">404</p>
    <h1 className="mt-4 font-display text-[44px] font-bold md:text-[64px]">Article not found</h1>
    <p className="mt-4 text-white/60">The article you're looking for doesn't exist or has moved.</p>
    <Link to="/blog" data-testid="article-not-found-blog-link" className="btn-primary mt-10 inline-flex rounded-full px-7 py-4 font-display font-semibold">
      Back to Blog
    </Link>
  </div>
);

export default function BlogPost() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let alive = true;
    setState({ loading: true });
    api
      .get(`/blog/articles/${slug}`)
      .then((r) => alive && setState({ data: r.data }))
      .catch((e) => alive && setState({ notFound: e.response?.status === 404, error: e.response?.status !== 404 }));
    return () => {
      alive = false;
    };
  }, [slug]);

  if (state.notFound) return <NotFound />;
  if (state.error)
    return (
      <div className="container-o py-28 text-center text-white/60" data-testid="article-error">
        Article is unavailable right now. <BackLink />
      </div>
    );
  if (state.loading)
    return (
      <div className="mx-auto max-w-[720px] px-5 py-16" data-testid="article-skeleton">
        <span className="skeleton-o block h-6 w-40" />
        <span className="skeleton-o mt-8 block h-14 w-full" />
        <span className="skeleton-o mt-10 block aspect-[16/9] w-full" />
      </div>
    );

  const { article: a, latest } = state.data;
  return (
    <article data-testid="article-page">
      <div className="mx-auto max-w-[740px] px-5 pt-10 md:pt-16">
        <BackLink />
        <div className="mt-10 flex items-center gap-3">
          <CategoryPill>{a.category}</CategoryPill>
          <span className="font-mono text-[13px] text-white/50" data-testid="article-read-time">{a.read_time} min read</span>
        </div>
        <h1 data-testid="article-title" className="mt-5 font-display text-[34px] font-bold leading-[1.15] tracking-[-0.01em] md:text-[52px]">{a.title}</h1>
        <div className="mt-6 flex items-center gap-4 text-[14px] text-white/50">
          <span className="font-mono" data-testid="article-date">{fmtDate(a.published_at)}</span>
          <span className="h-4 w-px bg-white/20" />
          <span>{a.author}</span>
        </div>
      </div>
      {a.cover_image && (
        <div className="mx-auto mt-10 max-w-[760px] px-5">
          <img src={a.cover_image} alt={a.title} data-testid="article-cover" className="h-auto w-full rounded-[16px]" />
        </div>
      )}
      <div className="article-body mx-auto mt-12 max-w-[740px] px-5" data-testid="article-body" dangerouslySetInnerHTML={{ __html: a.body_html }} />
      <div className="mx-auto mt-14 max-w-[740px] px-5">
        <BackLink testid="article-back-link-bottom" />
      </div>
      {latest?.length > 0 && (
        <section className="container-o mt-20 border-t border-white/10 pb-8 pt-14" data-testid="article-latest">
          <h2 className="font-display text-[28px] font-bold md:text-[36px]">Latest posts</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((x) => <ArticleCard key={x.slug} a={x} />)}
          </div>
        </section>
      )}
    </article>
  );
}
