import { Link } from "react-router-dom";
import { useExplorer, useCursor, fmtNum, fmtUnits } from "@/lib/explorer";
import { BlockTable, TxTable } from "@/components/explorer/Tables";
import { Card, ErrorBox, PageTitle, Pager, SkeletonRows } from "@/components/explorer/bits";
import { AccountsTable, BatchesTable, ContractsTable, DepositsTable, InternalTable, OutputRootsTable, WithdrawalsTable } from "@/components/explorer/Extra";
import { Updated } from "@/components/site/Updated";

const List = ({ title, path, base, render, testid, sub, poll = 0 }) => {
  const cursor = useCursor();
  const { data, error, loading, updated } = useExplorer(path, { ...base, ...(cursor.params || {}) }, cursor.page === 1 ? poll : 0);
  return (
    <div data-testid={testid}>
      <PageTitle sub={sub}>{title}</PageTitle>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><Updated at={updated} light testid={`${testid}-updated`} /><Pager cursor={cursor} nextParams={data?.next_page_params} testid={`${testid}-pager`} /></div>
      {error ? <ErrorBox /> : loading || !data ? <SkeletonRows /> : render(data.items, cursor)}
      <div className="mt-4 flex justify-end"><Pager cursor={cursor} nextParams={data?.next_page_params} testid={`${testid}-pager-bottom`} /></div>
    </div>
  );
};

export const BlocksPage = () => <List title="Blocks" path="blocks" base={{ type: "block" }} poll={10000} testid="explorer-blocks" render={(items) => <BlockTable items={items} />} />;

export const TxsPage = () => <List title="Transactions" path="transactions" base={{ filter: "validated" }} poll={10000} testid="explorer-txs" render={(items) => <TxTable items={items} />} />;

const TokenTable = ({ items }) => (
  <Card className="overflow-hidden" testid="token-table">
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-[13px]">
        <thead className="bg-[#f7f8fa] text-[12px] text-[#5a6577]"><tr><th className="px-4 py-3 font-medium">Token</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 text-right font-medium">Holders</th><th className="px-4 py-3 text-right font-medium">Total supply</th></tr></thead>
        <tbody>
          {items.map((t, i) => (
            <tr key={t.address_hash} className="border-t border-[#eef0f4]" data-testid={`token-row-${i}`}>
              <td className="px-4 py-3"><Link to={`/explorer/token/${t.address_hash}`} data-testid={`token-link-${i}`} className="flex items-center gap-2 font-semibold text-[#6700ce]">{t.icon_url ? <img src={t.icon_url} alt="" className="h-5 w-5 rounded-full" /> : <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#eef0f4] text-[10px] text-[#5a6577]">{(t.symbol || "?")[0]}</span>}{t.name || "Unnamed token"} <span className="font-normal text-[#8a94a6]">({t.symbol || "—"})</span></Link></td>
              <td className="px-4 py-3">{t.type}</td>
              <td className="px-4 py-3 text-right">{fmtNum(t.holders_count)}</td>
              <td className="px-4 py-3 text-right">{fmtUnits(t.total_supply, t.decimals)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
);

export const TokensPage = () => <List title="Tokens" path="tokens" base={{}} testid="explorer-tokens" render={(items) => <TokenTable items={items} />} />;

const Count = ({ path, render }) => {
  const { data } = useExplorer(path);
  return data !== null && data !== undefined ? render(data) : null;
};

export const InternalTxsPage = () => <List title="Internal transactions" path="internal-transactions" base={{}} poll={15000} testid="explorer-internal" render={(items) => <InternalTable items={items} />} />;
export const VerifiedContractsPage = () => <List title="Verified contracts" path="smart-contracts" base={{}} testid="explorer-contracts"
  sub={<Count path="smart-contracts/counters" render={(c) => <span data-testid="contracts-counters">{fmtNum(c.smart_contracts)} contracts · {fmtNum(c.verified_smart_contracts)} verified · {fmtNum(c.new_verified_smart_contracts_24h)} verified in 24h</span>} />}
  render={(items) => <ContractsTable items={items} />} />;
export const TopAccountsPage = () => <List title="Top accounts by balance" path="addresses" base={{}} testid="explorer-accounts" render={(items, c) => <AccountsTable items={items} offset={(c.page - 1) * 50} />} />;
export const DepositsPage = () => <List title="Deposits (L1 → L2)" path="optimism/deposits" base={{}} testid="explorer-deposits"
  sub={<Count path="optimism/deposits/count" render={(n) => <span data-testid="deposits-count">A total of {fmtNum(n)} deposits found</span>} />} render={(items) => <DepositsTable items={items} />} />;
export const WithdrawalsPage = () => <List title="Withdrawals (L2 → L1)" path="optimism/withdrawals" base={{}} testid="explorer-withdrawals"
  sub={<Count path="optimism/withdrawals/count" render={(n) => <span data-testid="withdrawals-count">A total of {fmtNum(n)} withdrawals found</span>} />} render={(items) => <WithdrawalsTable items={items} />} />;
export const BatchesPage = () => <List title="Txn batches" path="optimism/batches" base={{}} testid="explorer-batches"
  sub={<Count path="optimism/batches/count" render={(n) => <span data-testid="batches-count">A total of {fmtNum(n)} batches found</span>} />} render={(items) => <BatchesTable items={items} />} />;
export const OutputRootsPage = () => <List title="Output roots" path="optimism/output-roots" base={{}} testid="explorer-output-roots" render={(items) => <OutputRootsTable items={items} />} />;
