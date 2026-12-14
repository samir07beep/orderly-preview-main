import { useEffect, useRef, useState } from "react";
import { CandlestickSeries, ColorType, createChart, HistogramSeries } from "lightweight-charts";
import { api } from "@/lib/api";

export const TIMEFRAMES = [["1m", "1m"], ["5m", "5m"], ["15m", "15m"], ["1h", "1h"], ["4h", "4h"], ["1d", "1D"], ["1w", "1W"]];
const UP = "#00b49e";
const DOWN = "#ff447a";

export const PriceChart = ({ symbol, display, watchKline, precision, tf, setTf, theme = "dark" }) => {
  const box = useRef(null);
  const chart = useRef(null);
  const series = useRef(null);
  const [state, setState] = useState("loading");
  const [ohlc, setOhlc] = useState(null);

  useEffect(() => {
    const c = createChart(box.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "rgba(255,255,255,0.54)", fontSize: 11, attributionLogo: true },
      grid: { vertLines: { color: "rgba(255,255,255,0.04)" }, horzLines: { color: "rgba(255,255,255,0.04)" } },
      rightPriceScale: { borderColor: "rgba(255,255,255,0.08)" },
      timeScale: { borderColor: "rgba(255,255,255,0.08)", timeVisible: true, secondsVisible: false },
      crosshair: { mode: 0 },
    });
    const candles = c.addSeries(CandlestickSeries, { upColor: UP, downColor: DOWN, borderVisible: false, wickUpColor: UP, wickDownColor: DOWN });
    const vol = c.addSeries(HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
    c.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    candles.priceScale().applyOptions({ scaleMargins: { top: 0.08, bottom: 0.22 } });
    c.subscribeCrosshairMove((p) => {
      const d = p?.seriesData?.get(candles);
      if (d) setOhlc(d);
    });
    chart.current = c;
    series.current = { candles, vol };
    return () => { series.current = null; chart.current = null; watchKline(null); c.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const light = theme === "light";
    chart.current?.applyOptions({
      layout: { textColor: light ? "rgba(20,18,28,0.6)" : "rgba(255,255,255,0.54)" },
      grid: { vertLines: { color: light ? "rgba(20,18,28,0.06)" : "rgba(255,255,255,0.04)" }, horzLines: { color: light ? "rgba(20,18,28,0.06)" : "rgba(255,255,255,0.04)" } },
    });
  }, [theme]);

  useEffect(() => {
    if (precision === undefined || !series.current) return;
    series.current.candles.applyOptions({ priceFormat: { type: "price", precision, minMove: 1 / 10 ** precision } });
  }, [precision]);

  useEffect(() => {
    let alive = true;
    let timer;
    const toBar = (k) => ({ time: k.time, open: k.open, high: k.high, low: k.low, close: k.close });
    const toVol = (k) => ({ time: k.time, value: k.volume, color: k.close >= k.open ? "rgba(0,180,158,0.35)" : "rgba(255,68,122,0.35)" });
    const load = () => {
      setState((s) => (s === "ready" ? s : "loading"));
      api.get("/trade/candles", { params: { symbol, resolution: tf, count: 400 }, timeout: 15000 })
        .then((r) => {
          if (!alive || !series.current) return;
          const rows = r.data.candles;
          series.current.candles.setData(rows.map(toBar));
          series.current.vol.setData(rows.map(toVol));
          chart.current.timeScale().fitContent();
          setOhlc(rows[rows.length - 1] || null);
          setState(rows.length ? "ready" : "empty");
          watchKline(tf, (k) => {
            if (!series.current) return;
            const bar = { time: Math.floor(k.startTime / 1000), open: k.open, high: k.high, low: k.low, close: k.close, volume: k.volume };
            try {
              series.current.candles.update(toBar(bar));
              series.current.vol.update(toVol(bar));
              setOhlc(bar);
            } catch { /* out-of-order bar */ }
          });
        })
        .catch(() => {
          if (!alive) return;
          if (series.current) { series.current.candles.setData([]); series.current.vol.setData([]); }
          setOhlc(null);
          setState("error");
          timer = setTimeout(load, 5000);
        });
    };
    load();
    return () => { alive = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, tf]);

  const chg = ohlc ? ohlc.close - ohlc.open : 0;
  const fmt = (v) => (typeof v === "number" ? v.toLocaleString("en-US", { minimumFractionDigits: precision ?? 2, maximumFractionDigits: precision ?? 2 }) : "—");

  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="trade-chart">
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-white/[0.06] px-3 py-1.5">
        {TIMEFRAMES.map(([k, l]) => (
          <button key={k} type="button" onClick={() => setTf(k)} data-testid={`chart-tf-${k}`} aria-pressed={tf === k} className={`rounded px-2 py-1 text-[12px] ${tf === k ? "bg-white/10 text-white" : "text-white/50 hover:text-white"}`}>{l}</button>
        ))}
      </div>
      <div className="relative min-h-0 flex-1">
        <div className="pointer-events-none absolute left-3 top-2 z-10 text-[12px]" data-testid="chart-legend">
          <span className="text-white/80">{symbol} · {TIMEFRAMES.find(([k]) => k === tf)[1]} · Orderly</span>
          {ohlc && (
            <span className={`ml-2 hidden sm:inline ${chg >= 0 ? "text-[#00b49e]" : "text-[#ff447a]"}`}>
              O{fmt(ohlc.open)} H{fmt(ohlc.high)} L{fmt(ohlc.low)} C{fmt(ohlc.close)}
            </span>
          )}
        </div>
        <div ref={box} className="absolute inset-0" data-testid="chart-canvas" data-state={state} data-resolution={tf} aria-label={`${display} price chart`} />
        {state === "error" && <div className="absolute inset-0 flex items-center justify-center text-[13px] text-white/60" data-testid="chart-error">Market data unavailable, retrying…</div>}
        {state === "loading" && <div className="absolute inset-0 flex items-center justify-center text-[13px] text-white/40">Loading chart…</div>}
      </div>
    </div>
  );
};
