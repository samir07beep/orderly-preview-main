import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Blocks, ArrowLeftRight, Coins, Fuel, Menu, X, ArrowUpRight, BarChart3, Layers, ArrowDownToLine, ArrowUpFromLine, GitBranch, FileCheck2, Users, Package, Workflow } from "lucide-react";
import { gasUsd, useExplorer } from "@/lib/explorer";
import { Updated } from "@/components/site/Updated";

const GROUPS = [
  ["Blockchain", [
    ["/explorer/txs", "Transactions", ArrowLeftRight, "txs"],
    ["/explorer/internal-txs", "Internal transactions", Workflow, "internal"],
    ["/explorer/deposits", "Deposits (L1 → L2)", ArrowDownToLine, "deposits"],
    ["/explorer/withdrawals", "Withdrawals (L2 → L1)", ArrowUpFromLine, "withdrawals"],
    ["/explorer/blocks", "Blocks", Blocks, "blocks"],
    ["/explorer/batches", "Txn batches", Package, "batches"],
    ["/explorer/output-roots", "Output roots", GitBranch, "output-roots"],
    ["/explorer/accounts", "Top accounts", Users, "accounts"],
    ["/explorer/verified-contracts", "Verified contracts", FileCheck2, "contracts"],
  ]],
  ["Tokens", [["/explorer/tokens", "Tokens", Coins, "tokens"]]],
  ["Charts & stats", [["/explorer/stats", "Charts & stats", BarChart3, "stats"]]],
];

const NavItems = ({ onClick }) => (
  <nav className="space-y-1">
    {GROUPS.map(([g, items]) => (
      <div key={g} className="pb-2">
        <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8a94a6]">{g}</p>
        {items.map(([to, label, Icon, id]) => (
          <NavLink key={to} to={to} onClick={onClick} data-testid={`explorer-nav-${id}`} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors ${isActive ? "bg-[#f1e9ff] font-semibold text-[#6700ce]" : "text-[#2d3748] hover:bg-[#f5f6f8] hover:text-[#6700ce]"}`}>
            <Icon className="h-[17px] w-[17px] shrink-0" /> {label}
          </NavLink>
        ))}
      </div>
    ))}
    <a href="/docs/build-on-omnichain/introduction" data-testid="explorer-nav-api" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] text-[#2d3748] hover:bg-[#f5f6f8]">
      <span aria-hidden="true" className="rounded border border-current px-1 text-[10px] font-bold">API</span> API <ArrowUpRight className="h-3.5 w-3.5" />
    </a>
  </nav>
);

const TopBar = () => {
  const { data, updated } = useExplorer("stats", null, 15000);
  const ch = data?.coin_price_change_percentage;
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#eef0f4] bg-[#f7f8fa] px-5 py-2 text-[12px] text-[#5a6577] lg:px-6" data-testid="explorer-topbar">
      <span className="flex items-center gap-4">
        <span data-testid="explorer-eth-price">ETH <b className="text-[#101112]">{data ? `$${Number(data.coin_price).toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "—"}</b>{typeof ch === "number" && <span className={ch < 0 ? "text-[#e53e3e]" : "text-[#0c8a4b]"}> {ch > 0 ? "+" : ""}{ch.toFixed(2)}%</span>}</span>
        <span className="hidden items-center gap-1 sm:flex" data-testid="explorer-gas"><Fuel className="h-3.5 w-3.5" /> Gas <b className="text-[#6700ce]">{data ? gasUsd(data) : "—"}</b></span>
      </span>
      <span className="flex items-center gap-3"><Updated at={updated} light testid="explorer-updated" /><Link to="/" data-testid="explorer-back-site" className="hidden text-[#6700ce] hover:underline sm:inline">orderly.network</Link></span>
    </div>
  );
};

export default function ExplorerLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div data-testid="explorer-layout" className="min-h-screen overflow-x-hidden bg-white text-[#101112]" style={{ colorScheme: "light" }}>
      <TopBar />
      <div className="flex">
        <aside className="hidden w-[250px] shrink-0 border-r border-[#eef0f4] px-4 py-6 lg:block">
          <Link to="/explorer" data-testid="explorer-logo" className="mb-8 block px-3"><img src="/brand-assets/wordmark-dark-purple.svg" alt="Orderly" className="h-7" style={{ filter: "hue-rotate(0deg)" }} /></Link>
          <NavItems />
        </aside>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between border-b border-[#eef0f4] px-5 py-3 lg:hidden">
            <Link to="/explorer"><img src="/brand-assets/wordmark-dark-purple.svg" alt="Orderly" className="h-6" /></Link>
            <button type="button" onClick={() => setOpen(!open)} aria-label="Menu" data-testid="explorer-menu-toggle" className="rounded-lg border border-[#e2e5ec] p-2">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
          {open && <div className="border-b border-[#eef0f4] px-3 py-3 lg:hidden" data-testid="explorer-mobile-menu"><NavItems onClick={() => setOpen(false)} /></div>}
          <main className="px-4 py-6 md:px-8 md:py-8"><Outlet /></main>
          <footer className="border-t border-[#eef0f4] px-5 py-8 text-[13px] text-[#5a6577] md:px-8" data-testid="explorer-footer">
            <p>Made with <a href="https://www.blockscout.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2b6cb0]">Blockscout</a></p>
            <p className="mt-2 max-w-[460px]">Scan, inspect, and analyze EVM based blockchains with Blockscout, a blockchain explorer for Ethereum networks.</p>
            <p className="mt-3">Data from explorer.orderly.network · <Link to="/" className="text-[#6700ce]">Back to orderly.network</Link></p>
          </footer>
        </div>
      </div>
    </div>
  );
}
