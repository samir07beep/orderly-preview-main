import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useExplorer } from "@/lib/explorer";
import { ExplorerSearch } from "@/components/explorer/ExplorerSearch";
import { Card, ErrorBox, NotFoundBox, PageTitle, SkeletonRows } from "@/components/explorer/bits";

const hrefOf = (r) => {
  if (r.type === "transaction") return `/explorer/tx/${r.transaction_hash}`;
  if (r.type === "block") return `/explorer/block/${r.block_number}`;
  if (r.type === "token") return `/explorer/token/${r.address_hash}`;
  if (r.address_hash) return `/explorer/address/${r.address_hash}`;
  return null;
};

const exact = (q, r) => {
  const v = q.toLowerCase();
  return [r.transaction_hash, r.block_hash, r.address_hash, r.block_number !== undefined ? String(r.block_number) : null].some((x) => x && x.toLowerCase() === v);
};

export const ExplorerSearchPage = () => {
  const [params] = useSearchParams();
  const q = (params.get("q") || "").trim();
  const nav = useNavigate();
  const { data, error } = useExplorer(q ? "search" : null, { q });
  const items = (data?.items || []).filter(hrefOf);

  useEffect(() => {
    const hit = items.find((r) => exact(q, r));
    if (hit) nav(hrefOf(hit), { replace: true });
  }, [items, q, nav]);

  return (
    <div data-testid="explorer-search-page">
      <PageTitle>Search results</PageTitle>
      <div className="mb-6 max-w-[720px]"><ExplorerSearch testid="explorer-search-again" /></div>
      {!q ? <p className="text-[#5a6577]">Enter an address, transaction hash, block number or token name.</p>
        : error ? <ErrorBox />
        : !data ? <SkeletonRows n={3} />
        : !items.length ? (
          <Card className="px-6 py-12 text-center" testid="explorer-no-results">
            <p className="font-display text-[20px] font-semibold">No results found</p>
            <p className="mt-2 text-[#5a6577]">Nothing matches “{q}”.</p>
          </Card>
        ) : (
          <Card className="divide-y divide-[#eef0f4]" testid="explorer-results">
            <p className="px-5 py-3 text-[13px] text-[#5a6577]">Found {items.length} matching result{items.length === 1 ? "" : "s"} for “{q}”</p>
            {items.map((r, i) => (
              <Link key={i} to={hrefOf(r)} data-testid={`explorer-result-${i}`} className="flex flex-wrap items-center gap-3 px-5 py-3 text-[14px] hover:bg-[#f7f8fa]">
                <span className="rounded bg-[#eef0f4] px-2 py-0.5 text-[12px] capitalize">{r.type}</span>
                <span className="font-medium text-[#6700ce]">{r.name ? `${r.name}${r.symbol ? ` (${r.symbol})` : ""}` : r.transaction_hash || r.address_hash || r.block_number}</span>
                {r.name && r.address_hash && <span className="break-all font-mono text-[12px] text-[#8a94a6]">{r.address_hash}</span>}
              </Link>
            ))}
          </Card>
        )}
    </div>
  );
};

export const ExplorerNotFound = () => <NotFoundBox />;
