import { Link, useParams } from "react-router-dom";
import { Box, ChevronLeft, ChevronRight } from "lucide-react";
import { useExplorer, fmtEth, fmtNum, fmtUnits, timeAgo, txTypeLabel } from "@/lib/explorer";
import { AddressLink, Badge, CopyBtn, ErrorBox, HashLink, NotFoundBox, PageTitle, Rows, SkeletonRows, StatusBadge } from "@/components/explorer/bits";
import { HolderTable, Tabs, TransferTable, transferTab, txTab } from "@/components/explorer/Tabs";
import { BalanceChart, BalanceTable, ContractPanel, InternalTable, JsonBox, LogsList, StateTable, TokensHeld } from "@/components/explorer/Extra";

const when = (ts) => (ts ? `${timeAgo(ts)} | ${new Date(ts).toUTCString()}` : "—");

const Gate = ({ state, what, children }) =>
  state.error === 404 ? <NotFoundBox what={what} /> : state.error && !state.data ? <ErrorBox /> : !state.data ? <SkeletonRows n={8} /> : children(state.data);

export const BlockPage = () => {
  const { id } = useParams();
  const valid = /^\d{1,12}$|^0x[0-9a-fA-F]{64}$/.test(id);
  const state = useExplorer(valid ? `blocks/${id}` : null);
  if (!valid) return <NotFoundBox what="block" />;
  return (
    <div data-testid="explorer-block">
      <Gate state={state} what="block">{(b) => (
        <>
          <PageTitle sub={<span className="flex items-center gap-2">
            <Link to={`/explorer/block/${b.height - 1}`} aria-label="Previous block" data-testid="block-prev" className="rounded border border-[#e2e5ec] p-1"><ChevronLeft className="h-4 w-4" /></Link>
            <Link to={`/explorer/block/${b.height + 1}`} aria-label="Next block" data-testid="block-next" className="rounded border border-[#e2e5ec] p-1"><ChevronRight className="h-4 w-4" /></Link>
          </span>}><span data-testid="block-title">Block #{b.height}</span></PageTitle>
          <Rows rows={[
            ["Block height", <span className="flex items-center gap-2"><Box className="h-4 w-4 text-[#8a94a6]" />{b.height}</span>],
            ["Size", `${fmtNum(b.size)} bytes`],
            ["Timestamp", when(b.timestamp)],
            ["Transactions", `${b.transactions_count} transaction${b.transactions_count === 1 ? "" : "s"}`],
            ["Fee recipient", <AddressLink addr={b.miner} full />],
            ["Gas used", `${fmtNum(b.gas_used)} (${Number(b.gas_used_percentage || 0).toFixed(2)}%)`],
            ["Gas limit", fmtNum(b.gas_limit)],
            ["Base fee per gas", `${fmtNum(b.base_fee_per_gas)} wei`],
            ["Burnt fees", fmtEth(b.burnt_fees)],
            ["Hash", <span className="flex items-center gap-2 font-mono text-[13px]">{b.hash}<CopyBtn text={b.hash} /></span>],
            ["Parent hash", <HashLink to={`/explorer/block/${b.height - 1}`} hash={b.parent_hash} full />],
          ]} />
          <Tabs testid="block-tabs" tabs={[txTab(`blocks/${b.height}/transactions`)]} />
        </>
      )}</Gate>
    </div>
  );
};

export const TxPage = () => {
  const { hash } = useParams();
  const valid = /^0x[0-9a-fA-F]{64}$/.test(hash);
  const state = useExplorer(valid ? `transactions/${hash}` : null, null, 15000);
  if (!valid) return <NotFoundBox what="transaction" />;
  return (
    <div data-testid="explorer-tx">
      <Gate state={state} what="transaction">{(t) => {
        const [label, tone] = txTypeLabel(t.transaction_types);
        return (
          <>
            <PageTitle>Transaction details</PageTitle>
            <Rows rows={[
              ["Transaction hash", <span className="flex items-center gap-2 font-mono text-[13px]" data-testid="tx-hash">{t.hash}<CopyBtn text={t.hash} /></span>],
              ["Status and method", <span className="flex flex-wrap items-center gap-2" data-testid="tx-status"><StatusBadge status={t.status} /><Badge tone={tone}>{label}</Badge>{t.method && <Badge>{t.method}</Badge>}</span>],
              ["Block", t.block_number ? <span><Link to={`/explorer/block/${t.block_number}`} data-testid="tx-block-link" className="text-[#6700ce]">{t.block_number}</Link> <span className="text-[#8a94a6]">· {fmtNum(t.confirmations)} block confirmations</span></span> : "Pending"],
              ["Timestamp", when(t.timestamp)],
              ["From", <span data-testid="tx-from"><AddressLink addr={t.from} full testid="tx-from-link" /></span>],
              [t.to ? "To" : "Contract created", <span data-testid="tx-to"><AddressLink addr={t.to || t.created_contract} full testid="tx-to-link" /></span>],
              ["Value", <span data-testid="tx-value">{fmtEth(t.value)}</span>],
              ["Transaction fee", <span data-testid="tx-fee">{fmtEth(t.fee?.value)}</span>],
              ["Gas price", `${fmtNum(t.gas_price)} wei`],
              ["Gas usage & limit", `${fmtNum(t.gas_used)} | ${fmtNum(t.gas_limit)}`],
              ["Nonce", `${t.nonce} · Position ${t.position ?? "—"}`],
              t.revert_reason && ["Revert reason", JSON.stringify(t.revert_reason)],
              ["Raw input", <code className="block max-h-40 overflow-auto rounded bg-[#f7f8fa] p-2 font-mono text-[12px]">{t.raw_input}</code>],
            ]} />
            <Tabs testid="tx-tabs" tabs={[
              transferTab(`transactions/${t.hash}/token-transfers`),
              ["internal", "Internal txns", `transactions/${t.hash}/internal-transactions`, null, (items) => <InternalTable items={items} />],
              ["logs", "Logs", `transactions/${t.hash}/logs`, null, (items) => <LogsList items={items} />],
              ["state", "State changes", `transactions/${t.hash}/state-changes`, null, (items) => <StateTable items={items} />],
              ["trace", "Raw trace", `transactions/${t.hash}/raw-trace`, null, (d) => <JsonBox data={d} testid="raw-trace" />, { raw: true }],
            ]} />
          </>
        );
      }}</Gate>
    </div>
  );
};

export const AddressPage = () => {
  const { hash } = useParams();
  const valid = /^0x[0-9a-fA-F]{40}$/.test(hash);
  const state = useExplorer(valid ? `addresses/${hash}` : null);
  const counters = useExplorer(valid ? `addresses/${hash}/counters` : null);
  if (!valid) return <NotFoundBox what="address" />;
  return (
    <div data-testid="explorer-address">
      <Gate state={state} what="address">{(a) => (
        <>
          <PageTitle sub={<span className="flex items-center gap-2 break-all font-mono text-[13px]">{a.hash}<CopyBtn text={a.hash} /></span>}>{a.is_contract ? "Contract details" : "Address details"}{a.name ? ` · ${a.name}` : ""}</PageTitle>
          <Rows rows={[
            ["Balance", <span data-testid="address-balance">{fmtEth(a.coin_balance)}{a.exchange_rate && Number(a.coin_balance) > 0 ? <span className="text-[#8a94a6]"> (${(Number(a.coin_balance) / 1e18 * Number(a.exchange_rate)).toLocaleString("en-US", { maximumFractionDigits: 2 })})</span> : null}</span>],
            a.token && ["Token", <Link to={`/explorer/token/${a.hash}`} className="text-[#6700ce]">{a.token.name} ({a.token.symbol})</Link>],
            ["Transactions", <span data-testid="address-tx-count">{fmtNum(counters.data?.transactions_count)}</span>],
            ["Token transfers", fmtNum(counters.data?.token_transfers_count)],
            ["Gas used", fmtNum(counters.data?.gas_usage_count)],
            ["Validations", fmtNum(counters.data?.validations_count)],
            ["Last balance update", a.block_number_balance_updated_at ? <Link to={`/explorer/block/${a.block_number_balance_updated_at}`} className="text-[#6700ce]">{a.block_number_balance_updated_at}</Link> : "—"],
            a.creator_address_hash && ["Creator", <AddressLink addr={{ hash: a.creator_address_hash }} full />],
          ]} />
          <Tabs testid="address-tabs" tabs={[
            txTab(`addresses/${a.hash}/transactions`),
            transferTab(`addresses/${a.hash}/token-transfers`),
            ["tokens", "Tokens", `addresses/${a.hash}/tokens`, null, (items) => <TokensHeld items={items} />],
            ["internal", "Internal txns", `addresses/${a.hash}/internal-transactions`, null, (items) => <InternalTable items={items} />],
            ["balance", "Coin balance history", `addresses/${a.hash}/coin-balance-history`, null, (items) => <BalanceTable items={items} />],
            ["balance-chart", "Balance chart", `addresses/${a.hash}/coin-balance-history-by-day`, null, (d) => <BalanceChart data={d} />, { raw: true }],
            ["logs", "Logs", `addresses/${a.hash}/logs`, null, (items) => <LogsList items={items} />],
            ...(a.is_contract ? [["contract", "Contract", `smart-contracts/${a.hash}`, null, (c) => <ContractPanel c={c} />, { raw: true }]] : []),
          ]} />
        </>
      )}</Gate>
    </div>
  );
};

export const TokenPage = () => {
  const { hash } = useParams();
  const valid = /^0x[0-9a-fA-F]{40}$/.test(hash);
  const state = useExplorer(valid ? `tokens/${hash}` : null);
  if (!valid) return <NotFoundBox what="token" />;
  return (
    <div data-testid="explorer-token">
      <Gate state={state} what="token">{(t) => (
        <>
          <PageTitle sub={<span className="flex items-center gap-2 break-all font-mono text-[13px]">{t.address_hash}<CopyBtn text={t.address_hash} /></span>}>
            <span data-testid="token-title">{t.name || "Unnamed token"} ({t.symbol || "—"})</span>
          </PageTitle>
          <Rows rows={[
            ["Type", t.type],
            ["Max total supply", `${fmtUnits(t.total_supply, t.decimals)} ${t.symbol || ""}`],
            ["Holders", fmtNum(t.holders_count)],
            ["Decimals", t.decimals ?? "—"],
            ["Contract", <AddressLink addr={{ hash: t.address_hash, is_contract: true }} full />],
            t.exchange_rate && ["Price", `$${t.exchange_rate}`],
          ]} />
          <Tabs testid="token-tabs" tabs={[
            ["transfers", "Token transfers", `tokens/${t.address_hash}/transfers`, null, (items) => <TransferTable items={items} />],
            ["holders", "Holders", `tokens/${t.address_hash}/holders`, null, (items) => <HolderTable items={items} decimals={t.decimals} symbol={t.symbol} />],
          ]} />
        </>
      )}</Gate>
    </div>
  );
};
