import { Link } from "react-router-dom";
import { ArrowRight, Box } from "lucide-react";
import { fmtEth, fmtNum, timeAgo, txTypeLabel } from "@/lib/explorer";
import { AddressLink, Badge, Card, HashLink, StatusBadge } from "@/components/explorer/bits";

export const TxTable = ({ items, testid = "tx-table" }) => (
  <Card className="overflow-hidden" testid={testid}>
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-[13px]">
        <thead className="bg-[#f7f8fa] text-[12px] text-[#5a6577]">
          <tr><th className="px-4 py-3 font-medium">Txn hash</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 font-medium">Method</th><th className="px-4 py-3 font-medium">Block</th><th className="px-4 py-3 font-medium">From / To</th><th className="px-4 py-3 text-right font-medium">Value ETH</th><th className="px-4 py-3 text-right font-medium">Fee ETH</th></tr>
        </thead>
        <tbody>
          {items.length ? items.map((t, i) => {
            const [label, tone] = txTypeLabel(t.transaction_types);
            return (
              <tr key={t.hash} className="border-t border-[#eef0f4] align-top" data-testid={`${testid}-row-${i}`}>
                <td className="px-4 py-3"><HashLink to={`/explorer/tx/${t.hash}`} hash={t.hash} testid={`${testid}-hash-${i}`} /><span className="mt-1 block text-[12px] text-[#8a94a6]">{timeAgo(t.timestamp)}</span></td>
                <td className="px-4 py-3"><span className="flex flex-col items-start gap-1"><Badge tone={tone}>{label}</Badge><StatusBadge status={t.status} /></span></td>
                <td className="px-4 py-3"><span className="inline-block max-w-[140px] truncate rounded bg-[#eef0f4] px-2 py-0.5 font-mono text-[12px]">{t.method || "—"}</span></td>
                <td className="px-4 py-3">{t.block_number ? <Link to={`/explorer/block/${t.block_number}`} className="text-[#6700ce]">{t.block_number}</Link> : "—"}</td>
                <td className="px-4 py-3"><span className="flex flex-col gap-1"><AddressLink addr={t.from} /><span className="flex items-center gap-1"><ArrowRight className="h-3 w-3 text-[#8a94a6]" /><AddressLink addr={t.to || t.created_contract} /></span></span></td>
                <td className="px-4 py-3 text-right">{fmtEth(t.value, "")}</td>
                <td className="px-4 py-3 text-right text-[#5a6577]">{fmtEth(t.fee?.value, "")}</td>
              </tr>
            );
          }) : <tr><td colSpan={7} className="px-4 py-10 text-center text-[#5a6577]">There are no transactions.</td></tr>}
        </tbody>
      </table>
    </div>
  </Card>
);

export const BlockTable = ({ items, testid = "block-table" }) => (
  <Card className="overflow-hidden" testid={testid}>
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-[13px]">
        <thead className="bg-[#f7f8fa] text-[12px] text-[#5a6577]">
          <tr><th className="px-4 py-3 font-medium">Block</th><th className="px-4 py-3 font-medium">Size, bytes</th><th className="px-4 py-3 font-medium">Txn</th><th className="px-4 py-3 font-medium">Gas used</th><th className="px-4 py-3 font-medium">Gas limit</th><th className="px-4 py-3 text-right font-medium">Base fee</th></tr>
        </thead>
        <tbody>
          {items.map((b, i) => (
            <tr key={b.hash} className="border-t border-[#eef0f4]" data-testid={`${testid}-row-${i}`}>
              <td className="px-4 py-3"><Link to={`/explorer/block/${b.height}`} data-testid={`${testid}-link-${i}`} className="flex items-center gap-2 font-semibold text-[#6700ce]"><Box className="h-4 w-4" />{b.height}</Link><span className="mt-1 block text-[12px] text-[#8a94a6]">{timeAgo(b.timestamp)}</span></td>
              <td className="px-4 py-3">{fmtNum(b.size)}</td>
              <td className="px-4 py-3">{b.transactions_count ? <Link to={`/explorer/block/${b.height}`} className="text-[#6700ce]">{b.transactions_count}</Link> : 0}</td>
              <td className="px-4 py-3">{fmtNum(b.gas_used)} <span className="text-[12px] text-[#8a94a6]">{Number(b.gas_used_percentage || 0).toFixed(2)}%</span></td>
              <td className="px-4 py-3">{fmtNum(b.gas_limit)}</td>
              <td className="px-4 py-3 text-right">{fmtNum(b.base_fee_per_gas)} wei</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
);
