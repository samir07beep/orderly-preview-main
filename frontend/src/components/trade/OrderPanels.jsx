import { useState } from "react";
import { Slider } from "@/components/ui/slider";

const Field = ({ label, value, onChange, unit, testid, disabled, placeholder }) => (
  <label className={`flex items-center rounded-md bg-white/[0.05] px-3 py-2 ${disabled ? "opacity-60" : "focus-within:ring-1 focus-within:ring-[#6700ce]"}`}>
    <span className="w-14 shrink-0 text-[12px] text-white/45">{label}</span>
    <input value={value} onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1"))} disabled={disabled} placeholder={placeholder} inputMode="decimal" data-testid={testid} className="min-w-0 flex-1 bg-transparent text-right font-mono text-[13px] text-white outline-none placeholder:text-white/30" />
    <span className="ml-2 shrink-0 text-[12px] text-white/50">{unit}</span>
  </label>
);

export const OrderForm = ({ base, mark, maxLeverage = 50, onRequireWallet }) => {
  const [type, setType] = useState("limit");
  const [side, setSide] = useState("buy");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");
  const [pct, setPct] = useState(0);
  const [lev, setLev] = useState(Math.min(10, maxLeverage));
  const [levOpen, setLevOpen] = useState(false);
  const [tpsl, setTpsl] = useState(false);
  const [tp, setTp] = useState("");
  const [sl, setSl] = useState("");
  const [reduce, setReduce] = useState(false);
  const px = type === "market" || !price ? mark : Number(price);
  const value = px && Number(qty) ? px * Number(qty) : 0;
  const buy = side === "buy";

  return (
    <div className="flex flex-col gap-3 p-3" data-testid="order-form">
      <div className="grid grid-cols-2 gap-2">
        <span className="rounded-md bg-white/[0.05] py-1.5 text-center text-[12px] text-white/80">Cross</span>
        <button type="button" onClick={() => setLevOpen(!levOpen)} data-testid="order-leverage" className="rounded-md bg-white/[0.05] py-1.5 text-center text-[12px] text-white/80 hover:bg-white/10">{lev}x</button>
      </div>
      {levOpen && (
        <div className="rounded-md bg-white/[0.04] p-3" data-testid="order-leverage-panel">
          <div className="mb-2 flex justify-between text-[12px] text-white/60"><span>Leverage</span><span className="text-white">{lev}x</span></div>
          <Slider min={1} max={maxLeverage} step={1} value={[lev]} onValueChange={([v]) => setLev(v)} data-testid="order-leverage-slider" />
          <div className="mt-1 flex justify-between text-[10px] text-white/35"><span>1x</span><span>{maxLeverage}x</span></div>
        </div>
      )}
      <div className="flex gap-4 border-b border-white/[0.06] text-[13px]">
        {[["limit", "Limit"], ["market", "Market"]].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setType(k)} data-testid={`order-type-${k}`} aria-pressed={type === k} className={`-mb-px border-b-2 pb-2 ${type === k ? "border-[#6700ce] text-white" : "border-transparent text-white/50 hover:text-white"}`}>{l}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1 rounded-md bg-white/[0.04] p-1">
        <button type="button" onClick={() => setSide("buy")} data-testid="order-side-buy" aria-pressed={buy} className={`rounded py-1.5 text-[13px] font-semibold ${buy ? "bg-[#00b49e] text-white" : "text-white/50"}`}>Buy</button>
        <button type="button" onClick={() => setSide("sell")} data-testid="order-side-sell" aria-pressed={!buy} className={`rounded py-1.5 text-[13px] font-semibold ${!buy ? "bg-[#ff447a] text-white" : "text-white/50"}`}>Sell</button>
      </div>
      <div className="flex justify-between text-[12px]"><span className="text-white/45">Available</span><span data-testid="order-available">0 USDC</span></div>
      {type === "limit" ? <Field label="Price" value={price} onChange={setPrice} unit="USDC" testid="order-price" placeholder={mark ? String(mark) : "0"} /> : <Field label="Price" value="Market" onChange={() => {}} unit="USDC" testid="order-price-market" disabled />}
      <Field label="Qty" value={qty} onChange={(v) => { setQty(v); setPct(0); }} unit={base} testid="order-qty" placeholder="0" />
      <div className="px-1">
        <Slider min={0} max={100} step={25} value={[pct]} onValueChange={([v]) => setPct(v)} data-testid="order-percent-slider" />
        <div className="mt-1.5 flex justify-between text-[10px] text-white/35">{[0, 25, 50, 75, 100].map((v) => <button key={v} type="button" onClick={() => setPct(v)} data-testid={`order-percent-${v}`}>{v}%</button>)}</div>
        {pct > 0 && <p className="mt-1 text-[11px] text-white/45" data-testid="order-percent-note">{pct}% of available balance (0 USDC) — connect a wallet to size orders.</p>}
      </div>
      <Field label="Total" value={value ? value.toFixed(2) : ""} onChange={() => {}} unit="USDC" testid="order-total" disabled placeholder="0" />
      <div className="space-y-2 text-[12px]">
        <label className="flex items-center gap-2"><input type="checkbox" checked={tpsl} onChange={(e) => setTpsl(e.target.checked)} data-testid="order-tpsl-toggle" className="accent-[#6700ce]" /> TP/SL</label>
        {tpsl && (
          <div className="space-y-2" data-testid="order-tpsl-fields">
            <Field label="TP" value={tp} onChange={setTp} unit="USDC" testid="order-tp-price" placeholder="TP price" />
            <Field label="SL" value={sl} onChange={setSl} unit="USDC" testid="order-sl-price" placeholder="SL price" />
          </div>
        )}
        <label className="flex items-center gap-2"><input type="checkbox" checked={reduce} onChange={(e) => setReduce(e.target.checked)} data-testid="order-reduce-only" className="accent-[#6700ce]" /> Reduce only</label>
      </div>
      <button type="button" onClick={onRequireWallet} data-testid="order-submit" className={`rounded-md py-2.5 text-[14px] font-semibold text-white ${buy ? "bg-[#00b49e] hover:bg-[#00a08c]" : "bg-[#ff447a] hover:bg-[#ee3369]"}`}>{buy ? "Buy / Long" : "Sell / Short"}</button>
      <dl className="space-y-1 text-[12px]">
        <div className="flex justify-between"><dt className="text-white/45">Order value</dt><dd data-testid="order-value">{value ? `${value.toFixed(2)} USDC` : "-- USDC"}</dd></div>
        <div className="flex justify-between"><dt className="text-white/45">Margin required</dt><dd data-testid="order-margin">{value ? `${(value / lev).toFixed(2)} USDC` : "-- USDC"}</dd></div>
        <div className="flex justify-between"><dt className="text-white/45">Est. liq. price</dt><dd>-- USDC</dd></div>
      </dl>
    </div>
  );
};

export const ConnectCard = ({ onConnect }) => (
  <div className="m-3 rounded-lg border border-white/10 bg-white/[0.03] p-4 text-center" data-testid="connect-card">
    <p className="font-display text-[17px] font-semibold text-[#9c75ff]">Connect wallet</p>
    <p className="mt-1 text-[12px] text-white/55">Please connect wallet before starting to trade</p>
    <button type="button" onClick={onConnect} data-testid="connect-card-button" className="mt-3 w-full rounded-md bg-[#6700ce] py-2 text-[13px] font-semibold hover:bg-[#7a1ae0]">Connect wallet</button>
  </div>
);

const TABS = ["Positions", "Pending", "TP/SL", "Filled", "Position history", "Order history"];

export const PositionsPanel = ({ onConnect }) => {
  const [tab, setTab] = useState(TABS[0]);
  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="positions-panel">
      <div className="no-scrollbar flex gap-5 overflow-x-auto border-b border-white/[0.06] px-3 text-[13px]">
        {TABS.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} data-testid={`positions-tab-${t.toLowerCase().replace(/[^a-z]+/g, "-")}`} className={`-mb-px shrink-0 border-b-2 py-2.5 ${tab === t ? "border-[#6700ce] text-white" : "border-transparent text-white/50 hover:text-white"}`}>{t}</button>
        ))}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center" data-testid="positions-empty">
        <p className="text-[13px] text-white/55">Connect wallet to view your positions</p>
        <button type="button" onClick={onConnect} data-testid="positions-connect" className="rounded-md border border-[#6700ce] px-4 py-1.5 text-[12px] text-[#c5a8ff] hover:bg-[#6700ce]/15">Connect wallet</button>
      </div>
    </div>
  );
};
