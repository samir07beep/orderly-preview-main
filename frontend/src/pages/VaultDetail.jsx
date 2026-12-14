import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApi, pctFmt } from "@/hooks/useApi";
import { fmtUsd, fmtInt } from "@/lib/format";
import { Box, ErrorNote, Loading, MockButton, Pills, Prose, StatTile } from "@/components/site/Bits";
import { WalletDialog } from "@/components/trade/WalletDialog";
import { StatusBadge } from "@/pages/Vaults";

const usd = (v) => (typeof v === "number" && v < 0 ? `-${fmtUsd(-v)}` : fmtUsd(v));
const RANGES = [["24h", "24H"], ["7d", "7D"], ["30d", "30D"], ["all_time", "All"]];

const Chart = ({ id }) => {
  const [type, setType] = useState("TVL");
  const [range, setRange] = useState("7d");
  const { data, error, loading, fetching } = useApi(`/vaults/${id}/chart`, { type, range });
  const pts = data?.points || [];
  const fmtT = (t) => new Date(t).toLocaleDateString("en-US", range === "24h" ? { hour: "2-digit", minute: "2-digit" } : { month: "short", day: "numeric" });
  return (
    <Box className="p-5 md:p-6" testid="vault-chart">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Pills options={[["TVL", "TVL"], ["PNL", "PnL"]]} value={type} onChange={setType} testid="vault-chart-type" />
        <Pills options={RANGES} value={range} onChange={setRange} testid="vault-chart-range" />
      </div>
      <div className={`h-[280px] transition-opacity ${fetching ? "opacity-40" : ""}`} data-testid="vault-chart-canvas" data-points={pts.length} data-range={fetching ? "" : range} data-type={fetching ? "" : type} aria-busy={fetching}>
        {error ? <div className="flex h-full items-center justify-center text-white/60">Data unavailable, please try again</div> : loading ? <Loading h={280} /> : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={pts} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9c75ff" stopOpacity={0.45} /><stop offset="100%" stopColor="#9c75ff" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="ts" tickFormatter={fmtT} stroke="rgba(255,255,255,0.4)" fontSize={11} minTickGap={40} />
              <YAxis tickFormatter={(v) => usd(v)} stroke="rgba(255,255,255,0.4)" fontSize={11} width={70} />
              <Tooltip labelFormatter={(t) => new Date(t).toLocaleString()} formatter={(v) => [usd(v), type === "TVL" ? "TVL" : "PnL"]} contentStyle={{ background: "#1a1724", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10 }} />
              <Area type="monotone" dataKey="value" stroke="#9c75ff" strokeWidth={2} fill="url(#vg)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Box>
  );
};

export default function VaultDetail() {
  const { id } = useParams();
  const { data: v, error } = useApi(`/vaults/${id}`);
  const [wallet, setWallet] = useState(false);
  return (
    <div className="container-o py-10 md:py-14" data-testid="vault-detail-page">
      <Link to="/vaults" data-testid="vault-back" className="mb-6 inline-flex items-center gap-2 text-[13px] text-white/60 hover:text-white"><ArrowLeft className="h-4 w-4" /> Vaults</Link>
      {error ? (error === 404 ? <Box className="px-6 py-16 text-center text-white/70" testid="vault-not-found">Vault not found</Box> : <ErrorNote />) : !v ? <Loading h={300} /> : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3"><h1 className="font-display text-[34px] font-bold md:text-[44px]" data-testid="vault-name">{v.name}</h1><StatusBadge s={v.status} /><span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] capitalize">{v.type} vault</span></div>
              <p className="mt-1 text-[13px] text-white/50">Managed by {v.manager} · {v.asset} · {v.chains.join(", ") || "—"}</p>
            </div>
            <Box className="grid grid-cols-2 gap-5 p-6 sm:grid-cols-4" testid="vault-stats">
              <StatTile testid="vault-stat-tvl" label="TVL" value={usd(v.tvl)} />
              <StatTile testid="vault-stat-apy" label="30D APY" value={pctFmt(v.apy_30d)} tone={v.apy_30d < 0 ? "text-[#FF6390]" : "text-[#1DF6B5]"} />
              <StatTile label="Lifetime APY" value={pctFmt(v.lifetime_apy)} />
              <StatTile label="Lifetime net PnL" value={usd(v.lifetime_net_pnl)} />
              <StatTile label="LPs" value={fmtInt(v.lp_count)} />
              <StatTile label="Vault age" value={`${v.age_days}d`} />
              <StatTile label="Share price" value={typeof v.share_price === "number" ? v.share_price.toFixed(4) : "—"} />
              <StatTile label="Performance fee" value={pctFmt(v.performance_fee_rate, 0)} />
            </Box>
            <Chart id={v.vault_id} />
            <Box className="p-6" testid="vault-details">
              <h2 className="mb-4 font-display text-[18px] font-semibold">Vault details</h2>
              <dl className="grid gap-x-8 gap-y-3 text-[13px] sm:grid-cols-2">
                {[["Recovery 30D APY", pctFmt(v.recovery_apy_30d), "recovery"], ["Valid HPR (days)", v.valid_hpr ?? "—", "hpr"], ["Total shares", fmtInt(v.total_shares), "shares"],
                  ["Withdrawal gate", v.gate_triggered ? "Triggered" : `Open (threshold ${pctFmt(v.gate_threshold_pct, 0)})`, "gate"], ["Trades", v.hide_trades ? "Hidden by manager" : "Public", "trades"],
                  ["Supported chains", (v.chains || []).join(", ") || "—", "chains"], ["Vault address", v.vault_address || "—", "address"], ["Manager address", v.manager_address || "—", "manager"],
                  ["Manager account ID", v.manager_account_id || "—", "account"]].map(([k, val, id]) => (
                  <div key={k} className="min-w-0" data-testid={`vault-detail-${id}`}><dt className="text-white/50">{k}</dt><dd className="mt-0.5 break-all">{val}</dd></div>
                ))}
              </dl>
            </Box>
            <Box className="p-6" testid="vault-about"><h2 className="mb-3 font-display text-[18px] font-semibold">About</h2><Prose html={v.description_html || "<p>No description.</p>"} testid="vault-description" /></Box>
          </div>
          <aside className="min-w-0">
            <Box className="space-y-4 p-6 lg:sticky lg:top-28" testid="vault-actions">
              <h2 className="font-display text-[18px] font-semibold">Deposit / Withdraw</h2>
              <dl className="space-y-2 text-[13px]">
                <div className="flex justify-between"><dt className="text-white/50">Min deposit</dt><dd>{v.min_deposit ?? "—"} {v.asset}</dd></div>
                <div className="flex justify-between"><dt className="text-white/50">Min withdrawal</dt><dd>{v.min_withdrawal ?? "—"} {v.asset}</dd></div>
                <div className="flex justify-between"><dt className="text-white/50">Lock duration</dt><dd>{v.lock_duration ?? "—"}h</dd></div>
                <div className="flex justify-between"><dt className="text-white/50">My balance</dt><dd>-- {v.asset}</dd></div>
              </dl>
              <div className="grid grid-cols-2 gap-2">
                <MockButton onClick={() => setWallet(true)} testid="vault-deposit">Deposit</MockButton>
                <MockButton onClick={() => setWallet(true)} testid="vault-withdraw" variant="outline">Withdraw</MockButton>
              </div>
              <p className="text-[11px] text-white/40">View-only preview: connecting a wallet is required and not available here.</p>
            </Box>
          </aside>
        </div>
      )}
      <WalletDialog open={wallet} onOpenChange={setWallet} />
    </div>
  );
}
