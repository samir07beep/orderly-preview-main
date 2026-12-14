import { Line, LineChart, ResponsiveContainer } from "recharts";
import { Updated } from "@/components/site/Updated";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useApi, pctFmt } from "@/hooks/useApi";
import { fmtUsd, fmtInt } from "@/lib/format";
import { Box, ErrorNote, Loading, MockButton, Pills, StatTile } from "@/components/site/Bits";
import { WalletDialog } from "@/components/trade/WalletDialog";

const usd = (v) => (typeof v === "number" && v < 0 ? `-${fmtUsd(-v)}` : fmtUsd(v));
const STATUS = { live: "bg-[#1DF6B5]/15 text-[#1DF6B5]", closing: "bg-[#f5b83d]/15 text-[#f5b83d]", closed: "bg-white/10 text-white/50" };

export const StatusBadge = ({ s }) => <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS[s] || STATUS.closed}`}>{s}</span>;

const SPARK_PARAMS = { type: "PNL", range: "7d" };
const Spark = ({ id }) => {
  const [n, setN] = useState(0);
  const { data, error } = useApi(n ? `/vaults/${id}/chart?retry=${n}` : `/vaults/${id}/chart`, SPARK_PARAMS);
  useEffect(() => { if (error && n < 3) { const t = setTimeout(() => setN((x) => x + 1), 1500 * (n + 1)); return () => clearTimeout(t); } return undefined; }, [error, n]);
  const pts = (data?.points || []).map((p) => ({ v: p.value }));
  if (!data) return <span className="block h-8 w-24 animate-pulse rounded bg-white/[0.04]" data-testid={error && n >= 3 ? "vault-spark-error" : "vault-spark-loading"} />;
  if (!pts.length) return <span className="block h-8 w-24" data-testid="vault-spark-empty" />;
  const up = pts[pts.length - 1].v >= pts[0].v;
  return (
    <span className="block h-8 w-24" data-testid="vault-spark" data-points={pts.length}>
      <ResponsiveContainer width="100%" height="100%"><LineChart data={pts}><Line dataKey="v" stroke={up ? "#1DF6B5" : "#FF6390"} strokeWidth={1.6} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer>
    </span>
  );
};

const VaultTable = ({ rows, testid }) => {
  const nav = useNavigate();
  return (
    <Box className="overflow-hidden" testid={testid}>
      <div className="no-scrollbar relative overflow-x-auto">
        <table className="w-full min-w-[840px] text-left text-[13px]">
          <thead className="border-b border-white/10 text-[12px] text-white/50">
            <tr><th className="px-5 py-3 font-medium">Vault name</th><th className="px-5 py-3 font-medium">Type</th><th className="px-5 py-3 text-right font-medium">TVL</th><th className="px-5 py-3 text-right font-medium">30D APY</th><th className="px-5 py-3 text-right font-medium">Lifetime APY</th><th className="px-5 py-3 text-right font-medium">Vault age</th><th className="px-5 py-3 font-medium">7D PnL</th><th className="px-5 py-3 font-medium">Status</th></tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((v) => (
              <tr key={v.vault_id} onClick={() => nav(`/vaults/${v.vault_id}`)} data-testid={`vault-row-${v.vault_id.slice(0, 10)}`} className="cursor-pointer border-b border-white/5 last:border-b-0 hover:bg-white/[0.03]">
                <td className="px-5 py-4"><span className="block font-semibold" data-testid="vault-row-name">{v.name}</span><span className="text-[12px] text-white/45">{v.manager}</span></td>
                <td className="px-5 py-4 capitalize text-white/70">{v.type}</td>
                <td className="px-5 py-4 text-right font-semibold" data-testid="vault-row-tvl">{usd(v.tvl)}</td>
                <td className={`px-5 py-4 text-right ${v.apy_30d < 0 ? "text-[#FF6390]" : "text-[#1DF6B5]"}`} data-testid="vault-row-apy">{pctFmt(v.apy_30d)}</td>
                <td className={`px-5 py-4 text-right ${v.lifetime_apy < 0 ? "text-[#FF6390]" : "text-white/70"}`}>{pctFmt(v.lifetime_apy)}</td>
                <td className="px-5 py-4 text-right text-white/70">{v.age_days} days</td>
                <td className="px-5 py-4"><Spark id={v.vault_id} /></td>
                <td className="px-5 py-4"><StatusBadge s={v.status} /></td>
              </tr>
            )) : <tr><td colSpan={8} className="px-5 py-10 text-center text-white/50">No vaults match</td></tr>}
          </tbody>
        </table>
      </div>
    </Box>
  );
};

export default function Vaults() {
  const ov = useApi("/vaults/overview");
  const list = useApi("/vaults");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [wallet, setWallet] = useState(false);
  const rows = useMemo(() => list.data?.items || [], [list.data]);
  const protocol = rows.filter((v) => v.type === "protocol");
  const community = useMemo(() => rows.filter((v) => v.type !== "protocol" && (status === "all" || v.status === status) && (!q || v.name.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.tvl - a.tvl), [rows, status, q]);
  const o = ov.data;

  return (
    <div className="container-o py-12 md:py-16" data-testid="vaults-page">
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <Box className="relative overflow-hidden p-7 md:p-9" testid="vaults-hero">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#6700ce]/30 blur-3xl" />
            <h1 className="relative font-display text-[40px] font-bold md:text-[52px]">Vaults</h1>
            <div className="relative mt-2"><Updated at={list.data?.updated_at} stale={list.data?.source === "cached"} testid="vaults-updated" /></div>
            <p className="relative mt-2 max-w-[520px] text-[15px] text-white/60">Deposit USDC into strategy vaults run by professional market makers and community managers, and earn from Orderly's liquidity.</p>
            {ov.error && !o ? <p className="relative mt-6 text-white/60" data-testid="vaults-overview-error">Data unavailable, please try again</p> : (
              <div className="relative mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4">
                <StatTile testid="vaults-stat-tvl" label="TVL" value={o ? usd(o.tvl) : "—"} />
                <StatTile testid="vaults-stat-pnl" label="Lifetime net PnL" value={o ? usd(o.lifetime_net_pnl) : "—"} tone="text-[#1DF6B5]" />
                <StatTile testid="vaults-stat-count" label="Vaults" value={o ? fmtInt(o.count) : "—"} />
                <StatTile testid="vaults-stat-lps" label="LPs" value={o ? fmtInt(o.lp_count) : "—"} />
              </div>
            )}
          </Box>

          <h2 className="mb-4 mt-10 font-display text-[22px] font-semibold">Protocol vaults</h2>
          {list.error && !list.data ? <ErrorNote testid="vaults-error" /> : list.loading ? <Loading /> : <VaultTable rows={protocol} testid="protocol-vaults" />}

          <div className="mb-4 mt-10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-[22px] font-semibold">Community vaults</h2>
            <MockButton onClick={() => setWallet(true)} testid="vaults-create">Create vault</MockButton>
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Pills options={[["all", "All"], ["live", "Live"], ["closing", "Closing"], ["closed", "Closed"]]} value={status} onChange={setStatus} testid="vaults-status" />
            <label className="relative w-full max-w-[280px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search vaults" data-testid="vaults-search" className="w-full rounded-full border border-white/10 bg-[#130e1d] py-2 pl-9 pr-3 text-[13px] outline-none focus:border-[#6700ce]" />
            </label>
          </div>
          {list.error && !list.data ? <ErrorNote /> : list.loading ? <Loading /> : <VaultTable rows={community} testid="community-vaults" />}
        </div>

        <aside className="lg:pt-0">
          <Box className="p-6 lg:sticky lg:top-28" testid="vaults-holdings">
            <h2 className="font-display text-[18px] font-semibold">My holdings</h2>
            <p className="mt-6 text-center text-[13px] text-white/50">Connect wallet to view your holdings</p>
            <MockButton onClick={() => setWallet(true)} testid="vaults-connect" className="mt-4 w-full">Connect wallet</MockButton>
          </Box>
        </aside>
      </div>
      <WalletDialog open={wallet} onOpenChange={setWallet} />
    </div>
  );
}
