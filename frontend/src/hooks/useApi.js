import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export const useApi = (path, params) => {
  const key = `${path}?${new URLSearchParams(params || {}).toString()}`;
  const [s, set] = useState({ data: null, error: null, key: null });
  useEffect(() => {
    if (!path) return undefined;
    let alive = true;
    api.get(path, { params: params || {}, timeout: 20000 })
      .then((r) => alive && set({ data: r.data, error: null, key }))
      .catch((e) => alive && set({ data: null, error: e.response?.status || "error", key }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const samePath = s.key?.split("?")[0] === path;
  const data = samePath ? s.data : null;
  const error = s.key === key ? s.error : null;
  return { data, error, loading: !data && !error, fetching: s.key !== key };
};

export const ERR = "Data unavailable, please try again";
export const pctFmt = (v, d = 2) => (typeof v === "number" ? `${(v * 100).toFixed(d)}%` : "—");
export const short = (a) => (a ? `${a.slice(0, 6)}...${a.slice(-4)}` : "—");
export const ago = (sec) => {
  const s = Math.round(Date.now() / 1000 - sec);
  const abs = Math.abs(s);
  const u = abs < 3600 ? [Math.round(abs / 60), "min"] : abs < 86400 ? [Math.round(abs / 3600), "h"] : [Math.round(abs / 86400), "d"];
  return s >= 0 ? `${u[0]}${u[1]} ago` : `in ${u[0]}${u[1]}`;
};
