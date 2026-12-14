import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export const useExplorer = (path, params = null, poll = 0) => {
  const key = `${path}?${new URLSearchParams(params || {}).toString()}`;
  const [state, setState] = useState({ data: null, error: null, loading: true, key: null });
  useEffect(() => {
    if (!path) return undefined;
    let alive = true;
    setState((s) => (s.key === key ? s : { data: null, error: null, loading: true, key }));
    const load = () =>
      api.get(`/explorer/${path}`, { params: Object.fromEntries(Object.entries(params || {}).map(([k, v]) => [k, v ?? ""])), timeout: 20000 })
        .then((r) => alive && setState({ data: r.data.data, source: r.data.source, updated: r.data.updated_at, error: null, loading: false, key }))
        .catch((e) => alive && setState((s) => ({ ...s, loading: false, error: e.response?.status === 404 ? 404 : "error", key })));
    load();
    const id = poll ? setInterval(load, poll) : null;
    return () => { alive = false; if (id) clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, poll]);
  return state;
};

export const useCursor = () => {
  const [stack, setStack] = useState([null]);
  const cur = stack[stack.length - 1];
  return {
    params: cur,
    page: stack.length,
    next: (p) => p && setStack((s) => [...s, p]),
    prev: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    first: () => setStack([null]),
  };
};

export const fmtNum = (v) => (v === null || v === undefined || v === "" ? "—" : Number(v).toLocaleString("en-US"));

export const fmtEth = (wei, unit = "ETH") => {
  if (wei === null || wei === undefined) return "—";
  const n = Number(wei) / 1e18;
  if (n === 0) return `0 ${unit}`;
  if (n < 0.00001) return `<0.00001 ${unit}`;
  return `${n.toLocaleString("en-US", { maximumFractionDigits: 6 })} ${unit}`;
};

export const fmtUnits = (raw, decimals) => {
  if (raw === null || raw === undefined) return "—";
  const n = Number(raw) / 10 ** Number(decimals || 0);
  return n.toLocaleString("en-US", { maximumFractionDigits: 6 });
};

export const timeAgo = (ts) => {
  if (!ts) return "—";
  const s = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export const shortHash = (h, a = 6, b = 4) => (h && h.length > a + b + 3 ? `${h.slice(0, a)}...${h.slice(-b)}` : h || "—");

export const txTypeLabel = (types = []) => {
  if (types.includes("op_stack_l1_attributes_transaction")) return ["L1 attr tx", "green"];
  if (types.includes("token_transfer")) return ["Token transfer", "orange"];
  if (types.includes("contract_creation")) return ["Contract creation", "blue"];
  if (types.includes("contract_call")) return ["Contract call", "blue"];
  if (types.includes("coin_transfer")) return ["Coin transfer", "orange"];
  return ["Transaction", "gray"];
};

export const gasUsd = (s) => {
  const usd = Number(s?.gas_prices?.average) * 21000 * 1e-9 * Number(s?.coin_price);
  if (!Number.isFinite(usd)) return "—";
  return usd < 0.01 ? "< $0.01" : `$${usd.toFixed(2)}`;
};
