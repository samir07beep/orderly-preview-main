import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtEth, fmtNum, fmtUnits, timeAgo } from "@/lib/explorer";
import { AddressLink, Badge, Card, HashLink } from "@/components/explorer/bits";

const Table = ({ head, rows, empty, testid, min = 820 }) => (
  <Card className="overflow-hidden" testid={testid}>
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full text-left text-[13px]" style={{ minWidth: min }}>
        <thead className="bg-[#f7f8fa] text-[12px] text-[#5a6577]"><tr>{head.map((h, i) => <th key={h} className={`px-4 py-3 font-medium ${i === head.length - 1 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((cells, i) => (
            <tr key={i} className="border-t border-[#eef0f4] align-top" data-testid={`${testid}-row-${i}`}>
              {cells.map((c, j) => <td key={j} className={`px-4 py-3 ${j === cells.length - 1 ? "text-right" : ""}`}>{c}</td>)}
            </tr>
          )) : <tr><td colSpan={head.length} className="px-4 py-10 text-center text-[#5a6577]">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  </Card>
);

const Ft = ({ from, to }) => <span className="flex flex-col gap-1"><AddressLink addr={from} /><span className="flex items-center gap-1"><ArrowRight className="h-3 w-3 text-[#8a94a6]" /><AddressLink addr={to} /></span></span>;
const Blk = ({ n }) => (n ? <Link to={`/explorer/block/${n}`} className="text-[#6700ce]">{n}</Link> : "—");
const L1 = ({ hash }) => (hash ? <span className="font-mono text-[12px] text-[#5a6577]" title={hash}>{hash.slice(0, 10)}…{hash.slice(-6)}</span> : "—");

export const InternalTable = ({ items, testid = "internal-table" }) => (
  <Table testid={testid} empty="There are no internal transactions." head={["Parent txn hash", "Type", "Block", "From / To", "Value ETH"]}
    rows={items.map((t) => [
      <><HashLink to={`/explorer/tx/${t.transaction_hash}`} hash={t.transaction_hash} /><span className="mt-1 block text-[12px] text-[#8a94a6]">{timeAgo(t.timestamp)}</span></>,
      <span className="flex flex-col items-start gap-1"><Badge tone="blue">{t.type || "call"}</Badge>{t.success === false && <Badge tone="red">Failed</Badge>}</span>,
      <Blk n={t.block_number} />, <Ft from={t.from} to={t.to || t.created_contract} />, fmtEth(t.value, ""),
    ])} />
);

export const LogsList = ({ items, testid = "logs-list" }) => (
  <div className="space-y-3" data-testid={testid}>
    {items.length ? items.map((l, i) => (
      <Card key={`${l.transaction_hash}-${l.index}`} className="p-4 text-[13px]" testid={`${testid}-item-${i}`}>
        <div className="grid gap-2 md:grid-cols-[120px_1fr]">
          <span className="text-[#5a6577]">Address</span><AddressLink addr={l.address} full />
          {l.decoded?.method_call && <><span className="text-[#5a6577]">Decoded</span><code className="break-all font-mono text-[12px]">{l.decoded.method_call}</code></>}
          <span className="text-[#5a6577]">Topics</span>
          <div className="space-y-1">{(l.topics || []).filter(Boolean).map((t, j) => <code key={j} className="block break-all font-mono text-[12px]">[{j}] {t}</code>)}</div>
          <span className="text-[#5a6577]">Data</span><code className="block max-h-28 overflow-auto break-all rounded bg-[#f7f8fa] p-2 font-mono text-[12px]">{l.data}</code>
          <span className="text-[#5a6577]">Log index</span><span>{l.index} · <Link to={`/explorer/tx/${l.transaction_hash}`} className="text-[#6700ce]">tx</Link></span>
        </div>
      </Card>
    )) : <Card className="px-4 py-10 text-center text-[#5a6577]">There are no logs.</Card>}
  </div>
);

export const StateTable = ({ items }) => (
  <Table testid="state-table" min={720} empty="There are no state changes." head={["Address", "Type", "Before", "After", "Change"]}
    rows={items.map((s) => [<AddressLink addr={s.address} />, s.type, fmtUnits(s.balance_before, s.token?.decimals ?? 18), fmtUnits(s.balance_after, s.token?.decimals ?? 18),
      s.change ? fmtUnits(s.change, s.token?.decimals ?? 18) : "—"])} />
);

export const JsonBox = ({ data, testid }) => (
  <Card className="p-0" testid={testid}><pre className="max-h-[520px] overflow-auto p-4 font-mono text-[12px] leading-[1.6] text-[#2d3748]">{JSON.stringify(data, null, 2)}</pre></Card>
);

export const TokensHeld = ({ items }) => (
  <Table testid="tokens-held" min={620} empty="There are no tokens." head={["Token", "Type", "Quantity"]}
    rows={items.map((t) => [<Link to={`/explorer/token/${t.token?.address_hash || t.token?.address}`} className="font-semibold text-[#6700ce]">{t.token?.name || "Token"} ({t.token?.symbol || "—"})</Link>, t.token?.type, fmtUnits(t.value, t.token?.decimals)])} />
);

export const BalanceChart = ({ data }) => {
  const pts = (data.items || data || []).map((p) => ({ date: p.date, value: Number(p.value) / 1e18 }));
  return (
    <Card className="p-4" testid="coin-balance-chart">
      {pts.length ? <div className="h-[260px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={pts}><XAxis dataKey="date" fontSize={11} stroke="#8a94a6" /><YAxis fontSize={11} stroke="#8a94a6" width={70} /><Tooltip formatter={(v) => `${v.toLocaleString("en-US", { maximumFractionDigits: 6 })} ETH`} /><Line dataKey="value" stroke="#6700ce" dot={false} strokeWidth={2} /></LineChart></ResponsiveContainer></div>
        : <p className="py-10 text-center text-[#5a6577]">There is no coin balance history.</p>}
    </Card>
  );
};

export const BalanceTable = ({ items }) => (
  <Table testid="coin-balance-table" min={620} empty="There is no coin balance history." head={["Block", "Txn", "Age", "Balance ETH"]}
    rows={items.map((b) => [<Blk n={b.block_number} />, b.transaction_hash ? <HashLink to={`/explorer/tx/${b.transaction_hash}`} hash={b.transaction_hash} /> : "—", timeAgo(b.block_timestamp),
      <span>{fmtEth(b.value, "")} <span className={Number(b.delta) < 0 ? "text-[#e53e3e]" : "text-[#0c8a4b]"}>({Number(b.delta) < 0 ? "" : "+"}{fmtEth(b.delta, "")})</span></span>])} />
);

export const ContractPanel = ({ c }) => (
  <div className="space-y-4" data-testid="contract-panel">
    <Card className="grid gap-2 p-4 text-[13px] md:grid-cols-[180px_1fr]">
      {[["Contract name", c.name], ["Verified", c.is_verified ? `Yes${c.verified_at ? ` · ${new Date(c.verified_at).toUTCString()}` : ""}` : "No"], ["Compiler", c.compiler_version], ["Language", c.language], ["EVM version", c.evm_version],
        ["Optimization", c.optimization_enabled ? `Enabled · ${c.optimization_runs} runs` : "Disabled"], ["License", c.license_type], ["Proxy type", c.proxy_type]].filter(([, v]) => v).map(([k, v]) => <div key={k} className="contents"><span className="text-[#5a6577]">{k}</span><span className="break-all">{v}</span></div>)}
    </Card>
    {c.source_code && <div><p className="mb-2 font-semibold">Contract source code</p><Card><pre className="max-h-[420px] overflow-auto p-4 font-mono text-[12px]" data-testid="contract-source">{c.source_code}</pre></Card></div>}
    {c.abi && <div><p className="mb-2 font-semibold">Contract ABI</p><JsonBox data={c.abi} testid="contract-abi" /></div>}
    {!c.source_code && c.deployed_bytecode && <div><p className="mb-2 font-semibold">Deployed bytecode</p><Card><pre className="max-h-[260px] overflow-auto break-all p-4 font-mono text-[12px] whitespace-pre-wrap">{c.deployed_bytecode}</pre></Card></div>}
  </div>
);

export const ContractsTable = ({ items }) => (
  <Table testid="contracts-table" empty="There are no verified contracts." head={["Contract", "Compiler", "Version", "Optimization", "Verified", "Balance ETH"]}
    rows={items.map((c) => [<AddressLink addr={c.address} />, c.language, <span className="font-mono text-[12px]">{c.compiler_version}</span>, c.optimization_enabled ? "Yes" : "No", timeAgo(c.verified_at), fmtEth(c.coin_balance, "")])} />
);

export const AccountsTable = ({ items, offset = 0 }) => (
  <Table testid="accounts-table" min={700} empty="There are no accounts." head={["Rank", "Address", "Txn count", "Balance ETH"]}
    rows={items.map((a, i) => [offset + i + 1, <AddressLink addr={a} full />, fmtNum(a.transactions_count), fmtEth(a.coin_balance, "")])} />
);

export const DepositsTable = ({ items }) => (
  <Table testid="deposits-table" empty="There are no deposits." head={["L1 block", "L2 txn hash", "Age", "L1 txn hash", "L1 txn origin", "Gas limit"]}
    rows={items.map((d) => [d.l1_block_number, <HashLink to={`/explorer/tx/${d.l2_transaction_hash}`} hash={d.l2_transaction_hash} />, timeAgo(d.l1_block_timestamp), <L1 hash={d.l1_transaction_hash} />, <L1 hash={d.l1_transaction_origin} />, fmtNum(d.l2_transaction_gas_limit)])} />
);

export const WithdrawalsTable = ({ items }) => (
  <Table testid="withdrawals-table" empty="There are no withdrawals." head={["Msg nonce", "From", "L2 txn hash", "Age", "Status", "L1 txn hash"]}
    rows={items.map((w) => [fmtNum(w.msg_nonce), <AddressLink addr={w.from} />, <HashLink to={`/explorer/tx/${w.l2_transaction_hash}`} hash={w.l2_transaction_hash} />, timeAgo(w.l2_timestamp), <Badge tone={/relayed/i.test(w.status) ? "green" : "gray"}>{w.status}</Badge>, <L1 hash={w.l1_transaction_hash} />])} />
);

export const BatchesTable = ({ items }) => (
  <Table testid="batches-table" min={720} empty="There are no batches." head={["Batch ID", "L1 txn hashes", "Age", "L2 blocks", "Txn count"]}
    rows={items.map((b) => [fmtNum(b.number ?? b.internal_id), <span className="flex flex-col gap-0.5">{(b.l1_transaction_hashes || []).slice(0, 2).map((h) => <L1 key={h} hash={h} />)}</span>, timeAgo(b.l1_timestamp), b.l2_start_block !== undefined ? `${fmtNum(b.l2_start_block)} – ${fmtNum(b.l2_end_block)}` : fmtNum(b.l2_block_end), fmtNum(b.transactions_count ?? b.transaction_count)])} />
);

export const OutputRootsTable = ({ items }) => (
  <Table testid="output-roots-table" min={720} empty="There are no output roots." head={["L2 output index", "Age", "L2 block", "L1 txn hash", "Output root"]}
    rows={items.map((o) => [fmtNum(o.l2_output_index), timeAgo(o.l1_timestamp), <Blk n={o.l2_block_number} />, <L1 hash={o.l1_transaction_hash} />, <L1 hash={o.output_root} />])} />
);
