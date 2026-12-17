// Orderly SDK default public stream id; only public topics are subscribed.
const WS_URL = process.env.REACT_APP_ORDERLY_WS_URL || "wss://ws-public.orderly.network/ws/perp";

// Public market-data stream; reconnects with backoff and re-subscribes every topic.
export class OrderlyStream {
  constructor({ onMessage, onStatus }) {
    this.onMessage = onMessage;
    this.onStatus = onStatus;
    this.topics = new Set();
    this.retry = 0;
    this.closed = false;
    this.id = 0;
    this.connect();
  }

  connect() {
    this.ws = new WebSocket(WS_URL);
    this.onStatus("connecting");
    this.ws.onopen = () => {
      this.retry = 0;
      this.topics.forEach((t) => this.send("subscribe", t));
      this.onStatus("open");
    };
    this.ws.onmessage = (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (m.event === "ping") { this.raw({ event: "pong", ts: m.ts }); return; }
      if (m.topic) this.onMessage(m);
    };
    this.ws.onclose = () => {
      if (this.closed) return;
      this.onStatus("reconnecting");
      const wait = Math.min(15000, 500 * 2 ** this.retry++);
      this.timer = setTimeout(() => this.connect(), wait);
    };
    this.ws.onerror = () => this.ws.close();
  }

  raw(obj) {
    if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(obj));
  }

  send(event, topic) {
    this.raw({ id: `${++this.id}`, topic, event });
  }

  subscribe(topic) {
    this.topics.add(topic);
    this.send("subscribe", topic);
  }

  unsubscribe(topic) {
    this.topics.delete(topic);
    this.send("unsubscribe", topic);
  }

  close() {
    this.closed = true;
    clearTimeout(this.timer);
    if (this.ws) this.ws.close();
  }
}

// Snapshot + incremental depth book; asks for a fresh snapshot on any sequence gap.
export class DepthBook {
  constructor(requestSnapshot) {
    this.requestSnapshot = requestSnapshot;
    this.reset();
  }

  reset() {
    this.asks = new Map();
    this.bids = new Map();
    this.ts = 0;
    this.ready = false;
    this.lastUpdate = 0;
  }

  snapshot(data, ts) {
    this.asks = new Map(data.asks.map(([p, q]) => [p, q]));
    this.bids = new Map(data.bids.map(([p, q]) => [p, q]));
    this.ts = ts;
    this.ready = true;
    this.lastUpdate = Date.now();
  }

  update(data, ts) {
    if (!this.ready || ts <= this.ts) return;
    if (data.prevTs !== this.ts) {
      this.ready = false;
      this.resyncs = (this.resyncs || 0) + 1;
      this.requestSnapshot();
      return;
    }
    const apply = (map, levels) => levels.forEach(([p, q]) => (q === 0 ? map.delete(p) : map.set(p, q)));
    apply(this.asks, data.asks || []);
    apply(this.bids, data.bids || []);
    this.ts = ts;
    this.lastUpdate = Date.now();
  }

  levels(depth, step) {
    const group = (map, up) => {
      const out = new Map();
      map.forEach((q, p) => {
        const k = step ? (up ? Math.ceil(p / step - 1e-9) : Math.floor(p / step + 1e-9)) * step : p;
        out.set(k, (out.get(k) || 0) + q);
      });
      return [...out.entries()];
    };
    const asks = group(this.asks, true).sort((a, b) => a[0] - b[0]).slice(0, depth);
    const bids = group(this.bids, false).sort((a, b) => b[0] - a[0]).slice(0, depth);
    return { asks, bids, ts: this.ts, lastUpdate: this.lastUpdate };
  }
}
