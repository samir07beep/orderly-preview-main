import { Link } from "react-router-dom";
import { useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApi, pctFmt } from "@/hooks/useApi";
import { fmtUsd } from "@/lib/format";
import { Box, ErrorNote, Loading, MockButton, StatTile } from "@/components/site/Bits";
import { WalletDialog } from "@/components/trade/WalletDialog";
import { BuyOrderDialog } from "@/components/site/BuyOrderDialog";
import { Updated } from "@/components/site/Updated";

const num = (v, d = 2) => (typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: d }) : "—");
const date = (s) => (s ? new Date(`${s}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "—");

const History = ({ rows }) => (
  <Box className="p-5 md:p-6" testid="staking-history">
    <h2 className="font-display text-[18px] font-semibold">Daily rewards &amp; total staked</h2>
    <p className="mb-4 text-[12px] text-white/45">Daily USD rewards (bars) vs total staked value in USD (line)</p>
    <div className="h-[280px]" data-testid="staking-history-chart" data-points={rows.length}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={11} tickFormatter={(d) => d.slice(5)} />
          <YAxis yAxisId="r" stroke="rgba(255,255,255,0.4)" fontSize={11} tickFormatter={(v) => fmtUsd(v)} width={60} />
          <YAxis yAxisId="s" orientation="right" stroke="rgba(255,255,255,0.4)" fontSize={11} tickFormatter={(v) => fmtUsd(v)} width={60} />
          <Tooltip formatter={(v, n) => [fmtUsd(v), n === "usd_reward" ? "Daily rewards" : "Total staked (USD)"]} contentStyle={{ background: "#1a1724", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10 }} />
          <Bar yAxisId="r" dataKey="usd_reward" fill="#6700ce" radius={[4, 4, 0, 0]} />
          <Line yAxisId="s" dataKey="total_staked_usd" stroke="#1DF6B5" strokeWidth={2} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  </Box>
);

export default function Staking() {
  const { data: d, error, loading } = useApi("/staking");
  const [wallet, setWallet] = useState(false);
  const open = () => setWallet(true);
  const last = d?.history?.[d.history.length - 1];
  return (
    <div className="container-o py-12 md:py-16" data-testid="staking-page">
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-[#9c75ff]">Powered by $ORDER</p>
      <h1 className="rise mt-3 font-display text-[44px] font-bold md:text-[60px]">Staking</h1>
      <div className="mt-2"><Updated at={d?.updated_at} stale={d?.source === "cached"} testid="staking-updated" /></div>
      <p className="mt-3 max-w-[640px] text-[16px] text-white/60">Stake ORDER/esORDER to accrue VALOR and get a share of Orderly's protocol revenue. <Link to="/docs/introduction/tokenomics/order-staking/staking" className="text-[#9c75ff] underline underline-offset-4">Learn more about staking</Link></p>
      {error && !d ? <div className="mt-10"><ErrorNote testid="staking-error" /></div> : loading ? <div className="mt-10"><Loading h={320} /></div> : (
        <div className="mt-10 space-y-6">
          <Box className="p-6 md:p-8" testid="staking-pool">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-[20px] font-semibold">ORDER/esORDER pool</h2><BuyOrderDialog><button type="button" data-testid="staking-buy-order" className="text-[13px] text-[#9c75ff] hover:underline">Buy ORDER</button></BuyOrderDialog></div>
            <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
              <StatTile testid="staking-total" label="Total staked" value={`${num(d.total_staked, 0)} ORDER`} sub={d.order_price ? `≈ ${fmtUsd(d.total_staked * d.order_price)}` : null} />
              <StatTile testid="staking-order-price" label="ORDER price" value={d.order_price ? `$${d.order_price.toFixed(4)}` : "—"} />
              <StatTile testid="staking-apr" label="Est. APR (latest day)" value={pctFmt(last?.apr)} tone="text-[#1DF6B5]" />
              <StatTile testid="staking-my" label="My staked" value="-- ORDER" sub="Connect wallet to view" />
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <MockButton onClick={open} testid="staking-stake">Stake</MockButton>
              <MockButton onClick={open} testid="staking-unstake" variant="outline">Unstake</MockButton>
              <MockButton onClick={open} testid="staking-claim" variant="outline">Claim rewards</MockButton>
            </div>
          </Box>
          <div className="grid gap-6 md:grid-cols-2">
            <Box className="p-6" testid="staking-valor">
              <h2 className="font-display text-[18px] font-semibold">VALOR · USDC rewards</h2>
              <div className="mt-5 grid grid-cols-2 gap-5">
                <StatTile testid="staking-valor-price" label="VALOR price" value={d.valor ? `$${num(d.valor.price_usdc, 6)}` : "—"} />
                <StatTile testid="staking-treasury" label="Treasury pool value" value={d.valor ? fmtUsd(d.valor.treasury_pool_value) : "—"} />
                <StatTile testid="staking-settlement" label="Next settlement date" value={date(d.valor?.next_settlement_date)} />
                <StatTile label="Total redeemed" value={d.valor ? `${num(d.valor.total_redeemed, 0)} VALOR` : "—"} />
              </div>
            </Box>
            <Box className="p-6" testid="staking-valor2">
              <h2 className="font-display text-[18px] font-semibold">VALOR · esORDER rewards</h2>
              <div className="mt-5 grid grid-cols-2 gap-5">
                <StatTile testid="staking-valor2-price" label="VALOR price" value={d.valor2 ? `${num(d.valor2.price_esorder, 6)} esORDER` : "—"} />
                <StatTile label="Treasury pool value" value={d.valor2 ? `${num(d.valor2.treasury_pool_value, 0)} esORDER` : "—"} />
                <StatTile label="Revenue share" value={pctFmt(d.valor2?.revenue_rate, 0)} />
                <StatTile label="Next settlement date" value={date(d.valor2?.next_settlement_date)} />
              </div>
            </Box>
          </div>
          <History rows={d.history} />
        </div>
      )}
      <WalletDialog open={wallet} onOpenChange={setWallet} />
    </div>
  );
}
