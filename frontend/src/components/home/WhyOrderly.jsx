import { useAccounts } from "@/hooks/useAccounts";
import { useStats } from "@/hooks/useStats";
import { fmtUsd } from "@/lib/format";
import { URLS, ext } from "@/lib/links";
import { Carousel } from "@/components/home/Carousel";

const BG = ["#3f0086", "#6700ce", "#4c00a3"];

const CARDS = [
  { title: "Deep Shared Liquidity", body: "One orderbook powers every builder. Your users get CEX-grade depth from day one — no bootstrapping needed.", img: "/images/deep-liquidity.png" },
  { title: "Omnichain by Default", body: "One integration across supported chains. Shared liquidity for your traders.", img: "/images/omnichain-by-default.png" },
  { title: "You own the economics", body: "Set your own fees. Keep your revenue. No rev-share traps.", img: "/images/you-own-the-economics.png" },
  { title: "Ship Fast", body: "White-label DEX in minutes. SDK: full custom integration in days.", img: "/images/ship-fast.png" },
  { title: "Self Custody", body: "User funds stay on-chain. No counterparty risk. Sleep at night.", img: "/images/self-custody.png" },
  { title: "Battle-Tested", img: "/images/battle-tested.png", battle: true },
];

const BattleBody = () => {
  const accounts = useAccounts();
  const { data, loading } = useStats();
  return (
    <div className="space-y-4 font-display text-[18px] leading-[1.35] text-white/85 md:text-[21px]">
      <p>
        {loading && !data ? (
          <span className="skeleton-o inline-block h-[30px] w-[150px] align-middle" />
        ) : (
          <span data-testid="battle-tested-volume" className="block font-display text-[34px] font-bold text-white md:text-[40px]">
            {fmtUsd(data?.total_volume)}
          </span>
        )}
        cumulative volume.
      </p>
      <p>Multiple audits.</p>
      <p>
        <a href={URLS.accounts} {...ext(URLS.accounts)} data-testid="battle-tested-accounts-link" className="block font-display text-[34px] font-bold text-white underline-offset-4 hover:underline md:text-[40px]">
          {accounts.value}
        </a>
        accounts across the ecosystem.
      </p>
    </div>
  );
};

export const WhyOrderly = () => (
  <Carousel title="Why Orderly?" testid="why-orderly-section">
    {CARDS.map((c, i) => (
      <article
        key={c.title}
        data-testid={`why-card-${c.title.toLowerCase().replace(/[^a-z]+/g, "-")}`}
        className="card-lift relative flex h-[440px] w-[82vw] max-w-[403px] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] p-7 md:h-[475px] md:p-9"
        style={{ background: BG[i % 3] }}
      >
        <h3 className="font-display text-[26px] font-bold leading-[1.15] md:text-[30px]">{c.title}</h3>
        <div className="mt-5 max-w-[330px]">
          {c.battle ? <BattleBody /> : <p className="font-display text-[18px] leading-[1.4] text-white/85 md:text-[21px]">{c.body}</p>}
        </div>
        <img
          src={c.img}
          alt=""
          loading="lazy"
          className={`pointer-events-none absolute bottom-6 right-6 w-auto object-contain ${c.battle ? "h-[150px] opacity-80" : "h-[190px] md:h-[210px]"}`}
        />
      </article>
    ))}
  </Carousel>
);
