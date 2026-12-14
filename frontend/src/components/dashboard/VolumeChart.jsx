import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { fmtUsd } from "@/lib/format";

const RANGES = [
  { id: "30d", label: "30D", days: 30 },
  { id: "90d", label: "90D", days: 90 },
  { id: "1y", label: "1Y", days: 365 },
  { id: "all", label: "ALL", days: 0 },
];

const TipBox = ({ active, payload }) =>
  active && payload?.length ? (
    <div className="rounded-xl border border-white/10 bg-[#130e1d] px-3 py-2 text-[13px] shadow-xl">
      <p className="font-mono text-white/60">{payload[0].payload.date}</p>
      <p className="font-display text-[16px] font-bold">{fmtUsd(payload[0].value)}</p>
    </div>
  ) : null;

export const VolumeChart = () => {
  const [all, setAll] = useState(null);
  const [failed, setFailed] = useState(false);
  const [range, setRange] = useState("90d");

  useEffect(() => {
    api
      .get("/volume/history")
      .then((r) => (r.data.points.length ? setAll(r.data.points) : setFailed(true)))
      .catch(() => setFailed(true));
  }, []);

  const points = useMemo(() => {
    if (!all) return [];
    const d = RANGES.find((r) => r.id === range).days;
    return d ? all.slice(-d) : all;
  }, [all, range]);

  const total = points.reduce((s, p) => s + p.volume, 0);

  return (
    <section data-testid="volume-chart-section" className="mt-6 rounded-[24px] border border-white/[0.06] bg-[#130e1d] p-5 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] font-bold md:text-[26px]">Daily Trading Volume</h2>
          <p className="mt-1 text-[14px] text-white/55">
            Total in range: <span data-testid="volume-chart-total" className="font-semibold text-white">{all ? fmtUsd(total) : "—"}</span>
          </p>
        </div>
        <div className="flex gap-1 rounded-[10px] bg-[#0d0a15] p-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              data-testid={`volume-range-${r.id}`}
              onClick={() => setRange(r.id)}
              className={`rounded-[8px] px-3 py-1.5 font-mono text-[12px] transition-colors ${range === r.id ? "bg-[#6700ce] text-white" : "text-white/55 hover:text-white"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 h-[300px] md:h-[360px]" data-testid="volume-chart">
        {!all && !failed && <div className="skeleton-o h-full w-full" data-testid="volume-chart-skeleton" />}
        {failed && <div className="flex h-full items-center justify-center text-white/50" data-testid="volume-chart-unavailable">— Volume history unavailable</div>}
        {all && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={points} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={40} />
              <YAxis tickFormatter={fmtUsd} tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 11 }} tickLine={false} axisLine={false} width={64} />
              <Tooltip content={<TipBox />} cursor={{ fill: "rgba(156,117,255,0.12)" }} />
              <Bar dataKey="volume" fill="#7a00f0" radius={[3, 3, 0, 0]} activeBar={{ fill: "#9c75ff" }} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
      <p className="mt-3 font-mono text-[11px] text-white/35">Source: api.orderly.org /md/volume/daily_stats (UTC days; last bar is today, partial)</p>
    </section>
  );
};
