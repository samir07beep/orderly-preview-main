import { useSyncExternalStore } from "react";

const subs = new Set();
const read = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const cache = {};
const get = (k, d) => (k in cache ? cache[k] : (cache[k] = read(k, d)));
const put = (k, v) => { cache[k] = v; localStorage.setItem(k, JSON.stringify(v)); subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

export const useStored = (key, initial) => {
  const v = useSyncExternalStore(subscribe, () => get(key, initial));
  return [v, (next) => put(key, typeof next === "function" ? next(get(key, initial)) : next)];
};

const EMPTY = [];
export const useFavourites = () => {
  const [fav, setFav] = useStored("orderly.trade.favourites", EMPTY);
  return { fav, toggle: (s) => setFav((f) => (f.includes(s) ? f.filter((x) => x !== s) : [...f, s])) };
};
