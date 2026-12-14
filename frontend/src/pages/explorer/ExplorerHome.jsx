import { Link } from "react-router-dom";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Box, Clock, ArrowLeftRight, Wallet, Fuel, ArrowRight } from "lucide-react";
import { gasUsd, useExplorer, fmtNum, fmtEth, timeAgo, txTypeLabel } from "@/lib/explorer";
import { ExplorerSearch } from "@/components/explorer/ExplorerSearch";
import { AddressLink, Badge, Card, ErrorBox, HashLink } from "@/components/explorer/bits";

const Tile = ({ icon: Icon, label, value, testid }) => (
  <div className="flex items-center gap-4 rounded-xl bg-[#f5f1fc] px-5 py-4" data-testid={testid}>
    <Icon className="h-6 w-6 text-[#2d3748]" />
    <div><p className="text-[12px] text-[#5a6577]">{label}</p><p className="font-display text-[18px] font-semibold">{value}</p></div>
  </div>
);

const short = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(2)}K` : `${n}`);

const Chart = () => {
  const { data } = useExplorer("stats/charts/transactions");
  const pts = (data?.chart_data || []).slice().reverse();
  const last = pts[pts.length - 1];
  return (
    <div className="rounded-xl bg-[#f5f1fc] p-5" data-testid="explorer-chart">
      <p className="text-[15px] font-semibold">Daily transactions</p>
      <p className="font-display text-[28px] font-bold" data-testid="explorer-chart-latest">{last ? short(last.transactions_count) : "—"}</p>
      <div className="h-[120px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={pts} margin={{ top: 6, right: 0, left: 0, bottom: 0 }}>
            <defs><linearGradient id="txg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6700ce" stopOpacity={0.35} /><stop offset="100%" stopColor="#6700ce" stopOpacity={0} /></linearGradient></defs>
            <XAxis dataKey="date" hide />
            <Tooltip formatter={(v) => [fmtNum(v), "Transactions"]} labelStyle={{ color: "#101112" }} contentStyle={{ borderRadius: 8, border: "1px solid #e2e5ec" }} />
            <Area type="monotone" dataKey="transactions_count" stroke="#4a0096" strokeWidth={2} fill="url(#txg)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const LatestBlocks = () => {
  const { data, error } = useExplorer("main-page/blocks", null, 8000);
  return (
    <section data-testid="explorer-latest-blocks">
      <h2 className="mb-3 font-display text-[18px] font-semibold">Latest blocks</h2>
      {error && !data ? <ErrorBox /> : (
        <div className="space-y-2.5">
          {(data || Array.from({ length: 5 }, () => null)).slice(0, 6).map((b, i) => (
            <Card key={b?.hash || i} className="px-4 py-3" testid={`latest-block-${i}`}>
              {b ? (
                <>
                  <div className="flex items-center justify-between"><Link to={`/explorer/block/${b.height}`} data-testid={`latest-block-link-${i}`} className="flex items-center gap-2 font-semibold text-[#6700ce]"><Box className="h-4 w-4 text-[#8a94a6]" />{b.height}</Link><span className="text-[13px] text-[#8a94a6]">{timeAgo(b.timestamp)}</span></div>
                  <p className="mt-1.5 text-[13px]">Txn <span className="text-[#5a6577]">{b.transactions_count}</span></p>
                </>
              ) : <span className="block h-10 animate-pulse rounded bg-[#eef0f4]" />}
            </Card>
          ))}
          <Link to="/explorer/blocks" data-testid="explorer-view-all-blocks" className="block pt-2 text-center text-[14px] text-[#6700ce]">View all blocks</Link>
        </div>
      )}
    </section>
  );
};

const LatestTxs = () => {
  const { data, error } = useExplorer("main-page/transactions", null, 8000);
  return (
    <section className="min-w-0" data-testid="explorer-latest-txs">
      <h2 className="mb-3 font-display text-[18px] font-semibold">Latest transactions</h2>
      {error && !data ? <ErrorBox /> : (
        <Card className="divide-y divide-[#eef0f4]">
          {(data || Array.from({ length: 5 }, () => null)).map((t, i) => {
            if (!t) return <div key={i} className="px-4 py-4"><span className="block h-10 animate-pulse rounded bg-[#eef0f4]" /></div>;
            const [label, tone] = txTypeLabel(t.transaction_types);
            return (
              <div key={t.hash} className="grid gap-2 px-4 py-3 text-[13px] md:grid-cols-[1.2fr_1.3fr_auto] md:items-center" data-testid={`latest-tx-${i}`}>
                <div className="min-w-0"><Badge tone={tone}>{label}</Badge><div className="mt-1.5 flex items-center gap-3"><HashLink to={`/explorer/tx/${t.hash}`} hash={t.hash} testid={`latest-tx-link-${i}`} /><span className="shrink-0 text-[#8a94a6]">{timeAgo(t.timestamp)}</span></div></div>
                <div className="flex min-w-0 flex-col gap-1"><AddressLink addr={t.from} /><span className="flex items-center gap-1"><ArrowRight className="h-3 w-3 text-[#8a94a6]" /><AddressLink addr={t.to || t.created_contract} /></span></div>
                <div className="text-[#5a6577] md:text-right"><p>Value <span className="text-[#101112]">{fmtEth(t.value)}</span></p><p>Fee <span className="text-[#101112]">{fmtEth(t.fee?.value)}</span></p></div>
              </div>
            );
          })}
          <Link to="/explorer/txs" data-testid="explorer-view-all-txs" className="block py-3 text-center text-[14px] text-[#6700ce]">View all transactions</Link>
        </Card>
      )}
    </section>
  );
};

export default function ExplorerHome() {
  const { data: s, error } = useExplorer("stats", null, 15000);
  const { data: blocks } = useExplorer("main-page/blocks", null, 8000);
  const latest = blocks?.[0]?.height;
  return (
    <div data-testid="explorer-home">
      <section className="rounded-2xl bg-[#6700ce] px-6 py-7 md:px-8 md:py-9">
        <h1 className="mb-5 font-display text-[28px] font-bold text-white md:text-[34px]" data-testid="explorer-title">Orderly explorer</h1>
        <ExplorerSearch big />
      </section>
      {error && !s && <div className="mt-5"><ErrorBox /></div>}
      <section className="mt-5 grid gap-3 lg:grid-cols-[1.1fr_1fr]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Tile testid="explorer-stat-latest-block" icon={Box} label="Latest block" value={fmtNum(latest || s?.total_blocks)} />
          <Tile testid="explorer-stat-block-time" icon={Clock} label="Average block time" value={s ? `${(s.average_block_time / 1000).toFixed(1)}s` : "—"} />
          <Tile testid="explorer-stat-total-txns" icon={ArrowLeftRight} label="Total txns" value={fmtNum(s?.total_transactions)} />
          <Tile testid="explorer-stat-addresses" icon={Wallet} label="Total addresses" value={fmtNum(s?.total_addresses)} />
          <div className="sm:col-span-2"><Tile testid="explorer-stat-gas" icon={Fuel} label="Gas tracker" value={s ? gasUsd(s) : "—"} /></div>
        </div>
        <Chart />
      </section>
      <p className="mt-2 text-[12px] text-[#8a94a6]" data-testid="explorer-eth-line">ETH price {s ? `$${Number(s.coin_price).toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "—"} · Transactions today {fmtNum(s?.transactions_today)}</p>
      <section className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        <LatestBlocks />
        <LatestTxs />
      </section>
    </div>
  );
}
