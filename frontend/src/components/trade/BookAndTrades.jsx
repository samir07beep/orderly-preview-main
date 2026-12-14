import { useEffect, useMemo, useRef, useState } from "react";

const dec = (step) => Math.max(0, Math.round(-Math.log10(step)));

const group = (levels, step, up) => {
  const m = new Map();
  levels.forEach(([p, q]) => {
    const k = +((up ? Math.ceil(p / step - 1e-9) : Math.floor(p / step + 1e-9)) * step).toFixed(10);
    m.set(k, (m.get(k) || 0) + q);
  });
  return [...m.entries()].sort((a, b) => (up ? a[0] - b[0] : b[0] - a[0]));
};

const Row = ({ p, q, total, max, side, pd, qd, testid }) => (
  <div className="relative grid h-5 grid-cols-3 items-center px-3 font-mono text-[12px] tabular-nums" data-testid={testid}>
    <span className="absolute inset-y-0 right-0" style={{ width: `${Math.min(100, (total / max) * 100)}%`, background: side === "ask" ? "rgba(255,68,122,0.12)" : "rgba(0,180,158,0.12)" }} />
    <span className={`relative ${side === "ask" ? "text-[#ff447a]" : "text-[#00b49e]"}`}>{p.toFixed(pd)}</span>
    <span className="relative text-right text-white/80">{q.toFixed(qd)}</span>
    <span className="relative text-right text-white/60">{total.toFixed(qd)}</span>
  </div>
);

export const OrderBook = ({ book, tick, baseTick, base, mark }) => {
  const box = useRef(null);
  const [rows, setRows] = useState(10);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setRows(Math.max(4, Math.min(20, Math.floor((e.contentRect.height - 32) / 2 / 20)))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const steps = [tick, tick * 10, tick * 100].filter(Boolean);
  const [step, setStep] = useState(0);
  const st = steps[step] || tick;
  const pd = dec(st || 0.01);
  const qd = Math.min(5, dec(baseTick || 0.0001));
  const view = useMemo(() => {
    if (!book) return null;
    const asks = group(book.asks, st, true).slice(0, rows);
    const bids = group(book.bids, st, false).slice(0, rows);
    let a = 0; let b = 0;
    const A = asks.map(([p, q]) => [p, q, (a += q)]);
    const B = bids.map(([p, q]) => [p, q, (b += q)]);
    return { asks: A.reverse(), bids: B, max: Math.max(a, b) || 1 };
  }, [book, st, rows]);

  const bestAsk = book?.asks?.[0]?.[0];
  const bestBid = book?.bids?.[0]?.[0];
  const spread = bestAsk && bestBid ? bestAsk - bestBid : null;
  const bidSum = book ? book.bids.slice(0, rows).reduce((s, l) => s + l[1], 0) : 0;
  const askSum = book ? book.asks.slice(0, rows).reduce((s, l) => s + l[1], 0) : 0;
  const bidPct = bidSum + askSum ? (bidSum / (bidSum + askSum)) * 100 : 50;

  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="orderbook" data-ts={book?.ts || 0}>
      <div className="flex items-center justify-between px-3 py-2">
        <select value={step} onChange={(e) => setStep(Number(e.target.value))} data-testid="orderbook-step" aria-label="Price grouping" className="rounded bg-white/[0.06] px-2 py-1 text-[12px] text-white/80 outline-none">
          {steps.map((s, i) => <option key={s} value={i} className="bg-[#14121c]">{s.toFixed(dec(s))}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-3 px-3 pb-1 text-[11px] text-white/45">
        <span>Price(USDC)</span><span className="text-right">Qty({base})</span><span className="text-right">Total({base})</span>
      </div>
      <div ref={box} className="min-h-0 flex-1 overflow-hidden">
      {!view ? (
        <div className="flex h-full items-center justify-center text-[12px] text-white/40" data-testid="orderbook-loading">Loading order book…</div>
      ) : (
        <>
          <div data-testid="orderbook-asks">{view.asks.map(([p, q, t], i) => <Row key={p} p={p} q={q} total={t} max={view.max} side="ask" pd={pd} qd={qd} testid={`ask-row-${view.asks.length - 1 - i}`} />)}</div>
          <div className="flex items-center justify-between border-y border-white/[0.06] px-3 py-1.5" data-testid="orderbook-mid">
            <span className="font-mono text-[15px] font-semibold text-white" data-testid="orderbook-mark">{typeof mark === "number" ? mark.toFixed(pd) : "—"}</span>
            <span className="text-[11px] text-white/50" data-testid="orderbook-spread">Spread {spread !== null ? `${spread.toFixed(pd)} (${((spread / bestAsk) * 100).toFixed(4)}%)` : "—"}</span>
          </div>
          <div data-testid="orderbook-bids">{view.bids.map(([p, q, t], i) => <Row key={p} p={p} q={q} total={t} max={view.max} side="bid" pd={pd} qd={qd} testid={`bid-row-${i}`} />)}</div>
        </>
      )}
      </div>
      <div className="flex items-center gap-2 px-3 py-2 text-[11px]" data-testid="orderbook-ratio">
        <span className="text-[#00b49e]">B {bidPct.toFixed(1)}%</span>
        <span className="flex h-1 flex-1 overflow-hidden rounded bg-[#ff447a]"><span className="bg-[#00b49e]" style={{ width: `${bidPct}%` }} /></span>
        <span className="text-[#ff447a]">{(100 - bidPct).toFixed(1)}% S</span>
      </div>
    </div>
  );
};

export const RecentTrades = ({ trades, base, tick, baseTick }) => {
  const pd = dec(tick || 0.01);
  const qd = Math.min(5, dec(baseTick || 0.0001));
  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="recent-trades">
      <div className="grid grid-cols-3 px-3 py-2 text-[11px] text-white/45"><span>Price(USDC)</span><span className="text-right">Qty({base})</span><span className="text-right">Time</span></div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {!trades.length ? <p className="px-3 py-6 text-center text-[12px] text-white/40">No recent trades</p> : trades.map((t, i) => (
          <div key={`${t.ts}-${i}`} className="grid grid-cols-3 px-3 py-[3px] font-mono text-[12px] tabular-nums" data-testid={`trade-row-${i}`} data-side={t.side}>
            <span className={t.side === "BUY" ? "text-[#00b49e]" : "text-[#ff447a]"}>{Number(t.price).toFixed(pd)}</span>
            <span className="text-right text-white/80">{Number(t.size).toFixed(qd)}</span>
            <span className="text-right text-white/50">{new Date(t.ts).toLocaleTimeString("en-GB", { hour12: false })}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
