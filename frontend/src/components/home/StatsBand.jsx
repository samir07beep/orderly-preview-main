import { useStats } from "@/hooks/useStats";
import { fmtInt, fmtUsd } from "@/lib/format";
import { Reveal } from "@/components/site/Reveal";

const ITEMS = [
  { key: "total_volume", label: "Total Trading Volume", fmt: fmtUsd, id: "total-volume" },
  { key: "tvl", label: "TVL", fmt: fmtUsd, id: "tvl" },
  { key: "volume_24h", label: "24h Trading Volume", fmt: fmtUsd, id: "volume-24h" },
  { key: "open_interest", label: "Open Interest", fmt: fmtUsd, id: "open-interest" },
  { key: "live_builders", label: "Live builders", fmt: fmtInt, id: "live-builders" },
  { key: "chains", label: "Chains", fmt: fmtInt, id: "chains" },
];

export const StatsBand = () => {
  const { data, loading } = useStats();
  return (
    <section data-testid="stats-section" className="container-o">
      <Reveal className="stats-glow grain relative overflow-hidden rounded-[28px] px-4 py-10 md:px-10 md:py-14">
        <div className="relative z-10 grid grid-cols-2 gap-y-10 md:grid-flow-col md:grid-cols-3 md:grid-rows-2 md:gap-y-12">
          {ITEMS.map((it, i) => (
            <div
              key={it.key}
              data-testid={`stat-${it.id}`}
              className={`flex flex-col items-center text-center ${i % 2 === 0 ? "max-md:border-r max-md:border-white/20" : ""} ${i < 4 ? "md:border-r md:border-white/25" : ""}`}
            >
              <span className="font-display text-[15px] text-white/85 md:text-[24px]">{it.label}</span>
              {loading && !data ? (
                <span data-testid={`stat-${it.id}-skeleton`} className="skeleton-o mt-3 h-[40px] w-[110px] md:h-[60px] md:w-[220px]" />
              ) : (
                <span data-testid={`stat-${it.id}-value`} className="mt-2 font-display text-[30px] font-bold tracking-[-0.02em] tabular-nums md:text-[60px]">
                  {it.fmt(data?.[it.key])}
                </span>
              )}
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
};
