import { useTranslation } from "react-i18next";
import { tx } from "@/lib/i18n";
import { useAccounts } from "@/hooks/useAccounts";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import { useStats } from "@/hooks/useStats";
import { fmtInt, fmtUsd } from "@/lib/format";
import { URLS, slug } from "@/lib/links";
import { Pagination } from "@/components/site/Pagination";
import { LogoCircle } from "@/components/site/LogoCircle";

const TABS = ["All", "Builder", "Ecosystem", "Product"];
const BADGE = {
  Builder: "border-[#9c75ff]/40 bg-[#3f0086]/40 text-[#c7b0ff]",
  Ecosystem: "border-[#1DF6B5]/30 bg-[#0b3326]/60 text-[#5ff2c4]",
  Product: "border-[#5aa9ff]/35 bg-[#0c2340]/60 text-[#8cc3ff]",
};

const Shapes = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
    <div className="absolute left-[8%] top-[6%] h-28 w-28 rotate-12 bg-[#9c75ff]" style={{ clipPath: "polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)" }} />
    <div className="absolute left-[5%] top-[45%] h-40 w-64 -rotate-[35deg] rounded-[50%] bg-[#3f0086]" />
    <div className="absolute left-[12%] top-[42%] h-16 w-16 rounded-full border border-white/30 bg-gradient-to-br from-white/40 to-[#6700ce]/60 backdrop-blur" />
    <div className="absolute left-[22%] top-[52%] h-9 w-9 rounded-full bg-[#6700ce]" />
    <div className="absolute right-[12%] top-[4%] h-14 w-14 bg-[#9c75ff]" style={{ clipPath: "polygon(0 0,100% 50%,0 100%)" }} />
    <div className="absolute right-[4%] top-[28%] h-40 w-40 rotate-45 rounded-[28px] bg-[#5a10c8]" />
  </div>
);

const PartnerCard = ({ p }) => (
  <a
    href={p.url}
    target="_blank"
    rel="noopener noreferrer"
    data-testid={`partner-card-${slug(p.name)}`}
    className="group flex flex-col gap-5 rounded-[20px] bg-[#130e1d] p-6 transition-[transform,background-color] duration-300 hover:-translate-y-1 hover:bg-[#181226]"
  >
    <div className="flex items-center gap-4">
      <LogoCircle src={p.logo} initials={p.initials} color={p.color} name={p.name} testid={`partner-logo-${slug(p.name)}`} />
      <div className="min-w-0">
        <h3 className="truncate font-display text-[19px] font-bold">{p.name}</h3>
        <span className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${BADGE[p.category]}`}>{p.category}</span>
      </div>
    </div>
    <p className="flex-1 text-[14px] leading-[1.65] text-white/65">{p.description}</p>
    <span data-testid={`partner-visit-${slug(p.name)}`} className="flex items-center gap-1.5 font-display text-[13px] font-semibold text-white/40 transition-colors group-hover:text-[#9c75ff]">
      Visit <ArrowUpRight className="h-3.5 w-3.5" />
    </span>
  </a>
);

const SkeletonGrid = () =>
  Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton-o h-[250px] rounded-[20px]" data-testid="partner-skeleton" />);

export default function Partners() {
  const { data } = useStats();
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get("category")) ? params.get("category") : "All";
  const page = Number(params.get("page")) || 1;
  const [res, setRes] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    setError(false);
    setRes((r) => (r ? { ...r, items: null } : r));
    api
      .get("/partners", { params: { category: tab, page, page_size: 12 } })
      .then((r) => alive && setRes(r.data))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [tab, page]);

  const update = (t, n) => {
    const p = {};
    if (t !== "All") p.category = t;
    if (n > 1) p.page = String(n);
    setParams(p);
  };
  const pick = (t) => update(t, 1);
  const accounts = useAccounts();
  const { i18n } = useTranslation();
  const goPage = (n) => {
    update(tab, n);
    document.getElementById("partners-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div data-testid="partners-page">
      <section className="relative overflow-hidden">
        <Shapes />
        <div className="container-o relative py-16 text-center md:py-24">
          <h1 className="rise font-display text-[40px] font-bold leading-[1.05] tracking-[-0.02em] md:text-[64px]">
            {i18n.language !== "en" ? <span data-i18n-skip>{tx("Explore Orderly's Unified Ecosystem")}</span> : <>Explore Orderly's<br />Unified Ecosystem</>}
          </h1>
          <p className="rise mx-auto mt-5 max-w-[600px] text-[15px] leading-[1.6] text-white/65 md:text-[17px]" style={{ animationDelay: "120ms" }}>
            An expansive ecosystem, featuring CEXs, DEXs, aggregators, wallets, and more, all powered by Orderly's permissionless liquidity layer.
          </p>
          <div className="stats-glow rise mx-auto mt-12 grid max-w-[1000px] grid-cols-3 rounded-[28px] px-2 py-8 md:py-11" style={{ animationDelay: "220ms" }} data-testid="partners-stats">
            {[
              { v: accounts.value, l: "Total Accounts", id: "accounts", href: URLS.accounts },
              { v: fmtUsd(data?.total_volume), l: "Total Trading Volume", id: "volume" },
              { v: fmtInt(data?.chains), l: "Supported chains", id: "chains" },
            ].map((s, i) => (
              <div key={s.id} className={`flex flex-col items-center gap-1 ${i < 2 ? "border-r border-white/25" : ""}`}>
                {s.href ? (
                  <a href={s.href} data-testid={`partners-stat-${s.id}`} className="font-display text-[24px] font-bold underline decoration-[#9c75ff] decoration-[3px] underline-offset-[6px] md:text-[56px]">
                    {s.v}
                  </a>
                ) : (
                  <span data-testid={`partners-stat-${s.id}`} className="font-display text-[24px] font-bold tabular-nums md:text-[56px]">{s.v}</span>
                )}
                <span className="text-[12px] text-white/80 md:text-[18px]">{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-o pb-8" id="partners-grid">
        <div className="no-scrollbar -mx-5 flex justify-start gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:justify-center sm:px-0" role="tablist">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              data-testid={`partners-tab-${t.toLowerCase()}`}
              onClick={() => pick(t)}
              className={`shrink-0 rounded-full px-6 py-3 font-display text-[15px] font-medium transition-colors duration-200 ${tab === t ? "bg-[#6700ce]" : "bg-[#221e30] hover:bg-[#2d2740]"}`}
            >
              {t}
              <span className="ml-2 font-mono text-[11px] opacity-75" data-testid={`partners-tab-${t.toLowerCase()}-count`}>
                {res?.counts?.[t] ?? ""}
              </span>
            </button>
          ))}
        </div>
        <div className="mx-auto mt-10 grid max-w-[1100px] gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5" data-testid="partners-grid">
          {error && <p className="col-span-full py-16 text-center text-white/55">Partners are unavailable right now.</p>}
          {!error && !res?.items && <SkeletonGrid />}
          {!error && res?.items && res.items.map((p) => <PartnerCard key={`${p.category}-${p.name}`} p={p} />)}
        </div>
        {res && <Pagination page={page} pages={res.pages} onChange={goPage} testid="partners-pagination" />}
      </section>
    </div>
  );
}
