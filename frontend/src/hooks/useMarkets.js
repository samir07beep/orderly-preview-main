import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export const useMarkets = () => {
  const [state, setState] = useState({ rows: [], loading: true });
  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get("/markets")
        .then((r) => alive && setState({ rows: r.data.rows, loading: false }))
        .catch(() => alive && setState((s) => ({ ...s, loading: false })));
    load();
    const id = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return state;
};
