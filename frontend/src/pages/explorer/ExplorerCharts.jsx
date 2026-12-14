import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { Card, ErrorBox, PageTitle, SkeletonRows } from "@/components/explorer/bits";
import { Updated } from "@/components/site/Updated";

const RES = ["DAY", "WEEK", "MONTH", "YEAR"];
const short = (v) => { const n = Math.abs(v); return n >= 1e9 ? `${(v / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(v / 1e3).toFixed(1)}K` : n < 1 && n > 0 ? Number(v.toPrecision(2)).toExponential(1) : `${Math.round(v)}`; };

const Chart = ({ c }) => {
  const opts = RES.filter((r) => (c.resolutions || []).includes(r));
  const [res, setRes] = useState(opts[0] || "DAY");
  const [pts, setPts] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let alive = true;
    setPts(null); setErr(false);
    api.get(`/explorer-stats/lines/${c.id}`, { params: { resolution: res }, timeout: 20000 })
      .then((r) => alive && setPts((r.data.data.chart || []).map((p) => ({ date: p.date, value: Number(p.value) }))))
      .catch(() => alive && setErr(true));
    return () => { alive = false; };
  }, [c.id, res]);
  return (
    <Card className="p-4" testid={`chart-${c.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0"><p className="font-semibold">{c.title}</p><p className="text-[12px] text-[#5a6577]">{c.description}</p></div>
        <div className="flex gap-1">{opts.map((r) => <button key={r} type="button" onClick={() => setRes(r)} data-testid={`chart-${c.id}-res-${r}`} className={`rounded px-2 py-1 text-[11px] font-semibold ${res === r ? "bg-[#6700ce] text-white" : "bg-[#f1f3f7] text-[#5a6577]"}`}>{r[0]}</button>)}</div>
      </div>
      <div className="mt-3 h-[180px]" data-testid={`chart-${c.id}-plot`} data-points={pts?.length || 0} data-resolution={res}>
        {err ? <p className="pt-16 text-center text-[13px] text-[#5a6577]">Chart unavailable</p> : !pts ? <div className="h-full animate-pulse rounded bg-[#f5f6f8]" /> : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={pts} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <XAxis dataKey="date" fontSize={10} stroke="#8a94a6" minTickGap={30} />
              <YAxis fontSize={10} stroke="#8a94a6" width={58} tickFormatter={short} />
              <Tooltip formatter={(v) => v.toLocaleString("en-US", { maximumFractionDigits: 8 })} />
              <Area dataKey="value" stroke="#6700ce" fill="#6700ce" fillOpacity={0.12} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};

const Counters = () => {
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/explorer-stats/counters").then((r) => setD(r.data)).catch(() => {}); }, []);
  if (!d) return null;
  return (
    <div className="mb-8" data-testid="stats-counters">
      <div className="mb-2"><Updated at={d.updated_at} light testid="stats-updated" /></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {d.data.counters.map((c) => <Card key={c.id} className="p-4" testid={`counter-${c.id}`}><p className="text-[12px] text-[#5a6577]">{c.title}</p><p className="mt-1 font-display text-[20px] font-semibold">{Number(c.value).toLocaleString("en-US", { maximumFractionDigits: 8 })}{c.units ? ` ${c.units}` : ""}</p></Card>)}
      </div>
    </div>
  );
};

export default function ExplorerCharts() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => { api.get("/explorer-stats/lines", { timeout: 20000 }).then((r) => setD(r.data.data)).catch(() => setErr(true)); }, []);
  return (
    <div data-testid="explorer-charts">
      <PageTitle>Charts & stats</PageTitle>
      <Counters />
      {err ? <ErrorBox /> : !d ? <SkeletonRows /> : d.sections.filter((s) => s.charts.length).map((s) => (
        <section key={s.id} className="mb-10" data-testid={`stats-section-${s.id}`}>
          <h2 className="mb-3 font-display text-[20px] font-semibold">{s.title}</h2>
          <div className="grid gap-4 lg:grid-cols-2">{s.charts.map((c) => <Chart key={c.id} c={c} />)}</div>
        </section>
      ))}
    </div>
  );
}
