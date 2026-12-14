import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useStats } from "@/hooks/useStats";
import { fmtInt, fmtUsd } from "@/lib/format";
import { VolumeChart } from "@/components/dashboard/VolumeChart";
import { MarketsTable } from "@/components/dashboard/MarketsTable";

const HEADLINE = [
  { key: "total_volume", label: "Lifetime Volume", id: "lifetime" },
  { key: "volume_ytd", label: "YTD Volume", id: "ytd" },
  { key: "volume_30d", label: "30D Volume", id: "30d" },
  { key: "volume_7d", label: "7D Volume", id: "7d" },
  { key: "volume_24h", label: "24H Volume", id: "24h" },
  { key: "tvl", label: "TVL", id: "tvl" },
  { key: "open_interest", label: "Open Interest", id: "oi" },
];

const SECONDARY = [
  { key: "live_builders", label: "Live builders" },
  { key: "chains", label: "Chains" },
  { key: "markets_count", label: "Active markets" },
];

const StatCard = ({ label, value, loading, id, accent }) => (
  <div data-testid={`dash-stat-${id}`} className={`rounded-[20px] border p-5 md:p-6 ${accent ? "border-transparent bg-[#6700ce]" : "border-white/[0.06] bg-[#130e1d]"}`}>
    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">{label}</p>
    {loading ? (
      <span className="skeleton-o mt-3 block h-[34px] w-[70%]" data-testid={`dash-stat-${id}-skeleton`} />
    ) : (
      <p data-testid={`dash-stat-${id}-value`} className="mt-2 font-display text-[28px] font-bold tabular-nums tracking-[-0.02em] md:text-[34px]">{value}</p>
    )}
  </div>
);

export default function Dashboard() {
  const { data, loading } = useStats();
  const [markets, setMarkets] = useState({ rows: [], loading: true });

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get("/markets")
        .then((r) => alive && setMarkets({ rows: r.data.rows, loading: false, updated: r.data.updated_at }))
        .catch(() => alive && setMarkets((m) => ({ ...m, loading: false })));
    load();
    const id = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const busy = loading && !data;
  return (
    <div data-testid="dashboard-page" className="container-o py-10 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.2em] text-[#9c75ff]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#44ded3]" /> Live network data
          </p>
          <h1 className="mt-3 font-display text-[40px] font-bold tracking-[-0.02em] md:text-[64px]">Orderly Dashboard</h1>
        </div>
        <p data-testid="dash-updated-at" className="font-mono text-[12px] text-white/50">
          {data?.updated_at ? `Updated ${new Date(data.updated_at).toLocaleTimeString()}${data.stale ? " (cached)" : ""}` : "—"}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {HEADLINE.map((h, i) => (
          <StatCard key={h.id} id={h.id} label={h.label} value={fmtUsd(data?.[h.key])} loading={busy} accent={i === 0} />
        ))}
        <div className="col-span-2 grid grid-cols-3 gap-3 rounded-[20px] border border-white/[0.06] bg-[#130e1d] p-5 md:col-span-1 md:p-6">
          {SECONDARY.map((s) => (
            <div key={s.key} data-testid={`dash-stat-${s.key}`}>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/50">{s.label}</p>
              <p className="mt-2 font-display text-[22px] font-bold">{busy ? "…" : fmtInt(data?.[s.key])}</p>
            </div>
          ))}
        </div>
      </div>

      <VolumeChart />
      <MarketsTable rows={markets.rows} loading={markets.loading} />
    </div>
  );
}
