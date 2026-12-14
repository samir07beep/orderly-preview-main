import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const StatsContext = createContext({ data: null, loading: true });

export const StatsProvider = ({ children }) => {
  const [state, setState] = useState({ data: null, loading: true });

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get("/stats")
        .then((r) => alive && setState({ data: r.data, loading: false }))
        .catch(() => alive && setState((s) => ({ ...s, loading: false })));
    load();
    const id = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  return <StatsContext.Provider value={state}>{children}</StatsContext.Provider>;
};

export const useStats = () => useContext(StatsContext);
