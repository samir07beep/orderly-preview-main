import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

export const routeFor = (q) => {
  const v = q.trim();
  if (/^\d{1,12}$/.test(v)) return `/explorer/block/${v}`;
  if (/^0x[0-9a-fA-F]{64}$/.test(v)) return `/explorer/search?q=${v}`;
  if (/^0x[0-9a-fA-F]{40}$/.test(v)) return `/explorer/address/${v}`;
  return `/explorer/search?q=${encodeURIComponent(v)}`;
};

export const ExplorerSearch = ({ big, testid = "explorer-search" }) => {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) nav(routeFor(q)); }} className="relative w-full" data-testid={testid}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a94a6]" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by address / txn hash / block / token..."
        data-testid={`${testid}-input`}
        className={`w-full rounded-lg border border-[#e2e5ec] bg-white pl-10 pr-24 text-[14px] text-[#101112] outline-none placeholder:text-[#8a94a6] focus:border-[#6700ce] ${big ? "h-12" : "h-10"}`}
      />
      <button type="submit" data-testid={`${testid}-submit`} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-[#6700ce] px-4 py-1.5 text-[13px] font-semibold text-white">Search</button>
    </form>
  );
};
