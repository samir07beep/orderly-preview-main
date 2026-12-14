import { useEffect, useState } from "react";

const ago = (iso) => {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  return s < 60 ? `${s}s ago` : s < 3600 ? `${Math.floor(s / 60)}m ago` : `${Math.floor(s / 3600)}h ago`;
};

export const Updated = ({ at, stale, light, testid = "updated-indicator" }) => {
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick((n) => n + 1), 5000); return () => clearInterval(id); }, []);
  if (!at) return <span data-testid={testid} />;
  const old = stale || Date.now() - new Date(at).getTime() > 15 * 60 * 1000;
  return (
    <span data-testid={testid} title={new Date(at).toUTCString()} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${light ? "bg-[#f1f3f7] text-[#5a6577]" : "bg-white/[0.06] text-white/60"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${old ? "bg-[#f5b83d]" : "animate-pulse bg-[#1DF6B5]"}`} />
      {old ? "Cached" : "Live"} · Updated {ago(at)}
    </span>
  );
};
