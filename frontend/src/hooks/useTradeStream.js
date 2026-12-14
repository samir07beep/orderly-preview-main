import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { DepthBook, OrderlyStream } from "@/lib/orderlyStream";

const RENDER_MS = 250;

export const useTradeStream = (symbol) => {
  const [status, setStatus] = useState("connecting");
  const [book, setBook] = useState(null);
  const [trades, setTrades] = useState([]);
  const [live, setLive] = useState({});
  const [restErr, setRestErr] = useState(false);
  const klineSub = useRef(null);
  const klineCb = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    let alive = true;
    setBook(null); setTrades([]); setLive({}); setRestErr(false);
    const topic = (t) => `${symbol}@${t}`;
    const depth = new DepthBook(() => stream.subscribe(topic("orderbook")));
    let tradeBuf = [];
    let dirty = false;

    const stream = new OrderlyStream({
      onStatus: (s) => {
        if (!alive) return;
        setStatus(s);
        if (s === "open") { depth.reset(); if (!stream.topics.has(topic("orderbook"))) stream.subscribe(topic("orderbook")); }
      },
      onMessage: (m) => {
        const d = m.data;
        switch (m.topic) {
          case topic("orderbook"):
            depth.snapshot(d, m.ts);
            stream.unsubscribe(topic("orderbook"));
            dirty = true;
            break;
          case topic("orderbookupdate"):
            depth.update(d, m.ts);
            dirty = true;
            break;
          case topic("trade"): {
            const rows = Array.isArray(d) ? d : [d];
            rows.forEach((r) => tradeBuf.unshift({ side: r.side, price: r.price ?? r.executed_price, size: r.size ?? r.executed_quantity, ts: r.ts ?? m.ts }));
            break;
          }
          case topic("markprice"): setLive((l) => ({ ...l, mark: d.price })); break;
          case topic("openinterest"): setLive((l) => ({ ...l, oi: d.openInterest })); break;
          case topic("estfundingrate"): setLive((l) => ({ ...l, funding: d.fundingRate, fundingTs: d.fundingTs })); break;
          case topic("ticker"): setLive((l) => ({ ...l, ticker: d })); break;
          default:
            if (klineSub.current && m.topic === topic(`kline_${klineSub.current}`) && klineCb.current) klineCb.current(d);
        }
      },
    });
    streamRef.current = stream;
    ["orderbookupdate", "trade", "markprice", "openinterest", "estfundingrate", "ticker"].forEach((t) => stream.subscribe(topic(t)));
    if (klineSub.current) stream.subscribe(topic(`kline_${klineSub.current}`));

    api.get("/trade/trades", { params: { symbol, limit: 50 } })
      .then((r) => alive && setTrades((cur) => {
        const seen = new Set(cur.map((t) => `${t.ts}-${t.price}-${t.size}`));
        return [...cur, ...r.data.trades.filter((t) => !seen.has(`${t.ts}-${t.price}-${t.size}`))].slice(0, 60);
      }))
      .catch(() => alive && setRestErr(true));

    const iv = setInterval(() => {
      if (dirty && depth.ready) { dirty = false; setBook(depth.levels(80, 0)); }
      if (tradeBuf.length) { const add = tradeBuf; tradeBuf = []; setTrades((cur) => [...add, ...cur].slice(0, 60)); }
    }, RENDER_MS);

    return () => { alive = false; clearInterval(iv); stream.close(); streamRef.current = null; };
  }, [symbol]);

  const watchKline = (res, cb) => {
    const s = streamRef.current;
    if (s && klineSub.current) s.unsubscribe(`${symbol}@kline_${klineSub.current}`);
    klineSub.current = res;
    klineCb.current = cb;
    if (s && res) s.subscribe(`${symbol}@kline_${res}`);
  };

  return { status, book, trades, live, restErr, watchKline };
};
