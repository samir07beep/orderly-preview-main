import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useCursor, useExplorer, fmtUnits, timeAgo } from "@/lib/explorer";
import { TxTable } from "@/components/explorer/Tables";
import { AddressLink, Card, ErrorBox, HashLink, Pager, SkeletonRows } from "@/components/explorer/bits";

export const TransferTable = ({ items, testid = "transfer-table" }) => (
  <Card className="overflow-hidden" testid={testid}>
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-[13px]">
        <thead className="bg-[#f7f8fa] text-[12px] text-[#5a6577]"><tr><th className="px-4 py-3 font-medium">Txn hash</th><th className="px-4 py-3 font-medium">From / To</th><th className="px-4 py-3 font-medium">Token</th><th className="px-4 py-3 text-right font-medium">Amount</th></tr></thead>
        <tbody>
          {items.length ? items.map((t, i) => (
            <tr key={`${t.transaction_hash}-${t.log_index}-${i}`} className="border-t border-[#eef0f4]" data-testid={`${testid}-row-${i}`}>
              <td className="px-4 py-3"><HashLink to={`/explorer/tx/${t.transaction_hash}`} hash={t.transaction_hash} /><span className="mt-1 block text-[12px] text-[#8a94a6]">{timeAgo(t.timestamp)}</span></td>
              <td className="px-4 py-3"><span className="flex flex-col gap-1"><AddressLink addr={t.from} /><span className="flex items-center gap-1"><ArrowRight className="h-3 w-3 text-[#8a94a6]" /><AddressLink addr={t.to} /></span></span></td>
              <td className="px-4 py-3">{t.token ? <Link to={`/explorer/token/${t.token.address_hash || t.token.address}`} className="text-[#6700ce]">{t.token.name || t.token.symbol || "Token"}</Link> : "—"}</td>
              <td className="px-4 py-3 text-right">{t.total?.value !== undefined ? `${fmtUnits(t.total.value, t.total.decimals ?? t.token?.decimals)} ${t.token?.symbol || ""}` : t.total?.token_id ? `#${t.total.token_id}` : "—"}</td>
            </tr>
          )) : <tr><td colSpan={4} className="px-4 py-10 text-center text-[#5a6577]">There are no token transfers.</td></tr>}
        </tbody>
      </table>
    </div>
  </Card>
);

export const HolderTable = ({ items, decimals, symbol }) => (
  <Card className="overflow-hidden" testid="holder-table">
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-[13px]">
        <thead className="bg-[#f7f8fa] text-[12px] text-[#5a6577]"><tr><th className="px-4 py-3 font-medium">Holder</th><th className="px-4 py-3 text-right font-medium">Quantity</th></tr></thead>
        <tbody>
          {items.length ? items.map((h, i) => (
            <tr key={h.address?.hash || i} className="border-t border-[#eef0f4]"><td className="px-4 py-3"><AddressLink addr={h.address} full /></td><td className="px-4 py-3 text-right">{fmtUnits(h.value, decimals)} {symbol}</td></tr>
          )) : <tr><td colSpan={2} className="px-4 py-10 text-center text-[#5a6577]">There are no holders.</td></tr>}
        </tbody>
      </table>
    </div>
  </Card>
);

const Paged = ({ path, base, render, testid }) => {
  const cursor = useCursor();
  const { data, error, loading } = useExplorer(path, { ...(base || {}), ...(cursor.params || {}) });
  return (
    <div data-testid={testid}>
      <div className="mb-3 flex justify-end"><Pager cursor={cursor} nextParams={data?.next_page_params} testid={`${testid}-pager`} /></div>
      {error ? <ErrorBox /> : loading || !data ? <SkeletonRows n={4} /> : render(data.items || [])}
    </div>
  );
};

const Raw = ({ path, render, testid }) => {
  const { data, error } = useExplorer(path);
  return <div data-testid={testid}>{error === 404 ? <Card className="px-4 py-10 text-center text-[#5a6577]">This contract's source code has not been verified.</Card> : error ? <ErrorBox /> : !data ? <SkeletonRows n={4} /> : render(data)}</div>;
};

export const Tabs = ({ tabs, testid }) => {
  const [cur, setCur] = useState(tabs[0][0]);
  const active = tabs.find((t) => t[0] === cur);
  return (
    <div className="mt-8" data-testid={testid}>
      <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto border-b border-[#eef0f4]">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setCur(k)} data-testid={`${testid}-${k}`} className={`shrink-0 border-b-2 px-4 py-2.5 text-[14px] ${cur === k ? "border-[#6700ce] font-semibold text-[#6700ce]" : "border-transparent text-[#5a6577] hover:text-[#101112]"}`}>{label}</button>
        ))}
      </div>
      {active[5]?.raw ? <Raw key={cur} path={active[2]} render={active[4]} testid={`${testid}-${cur}-list`} /> : <Paged key={cur} path={active[2]} base={active[3]} render={active[4]} testid={`${testid}-${cur}-list`} />}
    </div>
  );
};

export const txTab = (path) => ["txs", "Transactions", path, null, (items) => <TxTable items={items} />];
export const transferTab = (path) => ["transfers", "Token transfers", path, null, (items) => <TransferTable items={items} />];
