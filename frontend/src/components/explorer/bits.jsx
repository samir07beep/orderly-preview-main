import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Copy, Check, FileCode2 } from "lucide-react";
import { useCopy } from "@/components/site/CopyButton";
import { shortHash } from "@/lib/explorer";

export const Card = ({ children, className = "", testid }) => (
  <div data-testid={testid} className={`rounded-xl border border-[#e2e5ec] bg-white ${className}`}>{children}</div>
);

export const CopyBtn = ({ text, testid }) => {
  const { copied, copy } = useCopy();
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); copy(text); }} aria-label="Copy" data-testid={testid} className="shrink-0 text-[#8a94a6] hover:text-[#6700ce]">
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
};

export const HashLink = ({ to, hash, full, a = 6, b = 4, testid, mono = true }) => (
  <span className="inline-flex min-w-0 items-center gap-1.5">
    <Link to={to} data-testid={testid} className={`truncate font-medium text-[#6700ce] hover:text-[#4a0096] ${mono ? "font-mono text-[13px]" : ""}`}>{full ? hash : shortHash(hash, a, b)}</Link>
    <CopyBtn text={hash} />
  </span>
);

export const AddressLink = ({ addr, full, testid }) => {
  if (!addr) return <span className="text-[#8a94a6]">—</span>;
  const label = addr.name || null;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {addr.is_contract && <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[#8a94a6]" />}
      <Link to={`/explorer/address/${addr.hash}`} data-testid={testid} className="truncate font-medium text-[#6700ce] hover:text-[#4a0096]">{label || (full ? addr.hash : shortHash(addr.hash))}</Link>
      <CopyBtn text={addr.hash} />
    </span>
  );
};

const TONES = { green: "bg-[#e4f8ee] text-[#0c8a4b]", blue: "bg-[#e6f1fd] text-[#2b6cb0]", orange: "bg-[#fff1e0] text-[#c05621]", gray: "bg-[#eef0f4] text-[#4a5568]", red: "bg-[#fde8e8] text-[#c53030]" };
export const Badge = ({ tone = "gray", children, testid }) => <span data-testid={testid} className={`inline-flex items-center rounded px-2 py-0.5 text-[12px] font-medium ${TONES[tone]}`}>{children}</span>;

export const StatusBadge = ({ status }) =>
  status === "ok" ? <Badge tone="green">Success</Badge> : status === "error" ? <Badge tone="red">Failed</Badge> : <Badge tone="gray">Pending</Badge>;

export const Pager = ({ cursor, nextParams, testid = "explorer-pager" }) => (
  <div className="flex items-center gap-2" data-testid={testid}>
    <button type="button" onClick={cursor.first} disabled={cursor.page === 1} data-testid={`${testid}-first`} className="rounded-lg border border-[#e2e5ec] px-3 py-1.5 text-[13px] disabled:opacity-40">First</button>
    <button type="button" onClick={cursor.prev} disabled={cursor.page === 1} aria-label="Previous page" data-testid={`${testid}-prev`} className="rounded-lg border border-[#e2e5ec] p-1.5 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
    <span className="rounded-lg border border-[#6700ce] px-3 py-1 text-[13px] font-semibold text-[#6700ce]" data-testid={`${testid}-page`}>{cursor.page}</span>
    <button type="button" onClick={() => cursor.next(nextParams)} disabled={!nextParams} aria-label="Next page" data-testid={`${testid}-next`} className="rounded-lg border border-[#e2e5ec] p-1.5 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
  </div>
);

export const PageTitle = ({ children, sub }) => (
  <div className="mb-5">
    <h1 className="font-display text-[26px] font-semibold text-[#101112] md:text-[30px]">{children}</h1>
    {sub && <div className="mt-1 text-[14px] text-[#5a6577]">{sub}</div>}
  </div>
);

export const NotFoundBox = ({ what = "page" }) => (
  <Card className="px-6 py-16 text-center" testid="explorer-not-found">
    <p className="font-display text-[44px] font-bold text-[#6700ce]">404</p>
    <h1 className="mt-2 font-display text-[24px] font-semibold">Not found</h1>
    <p className="mt-2 text-[#5a6577]">This {what} does not exist on the Orderly chain.</p>
    <Link to="/explorer" data-testid="explorer-not-found-home" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#6700ce] px-5 py-2.5 text-[14px] font-semibold text-white">Back to explorer home <ArrowRight className="h-4 w-4" /></Link>
  </Card>
);

export const ErrorBox = () => (
  <Card className="px-6 py-12 text-center text-[#5a6577]" testid="explorer-error">Explorer data unavailable, please try again</Card>
);

export const Rows = ({ rows }) => (
  <Card className="divide-y divide-[#eef0f4]">
    {rows.filter(Boolean).map(([k, v]) => (
      <div key={k} className="grid gap-1 px-5 py-3.5 text-[14px] md:grid-cols-[220px_1fr] md:gap-4" data-testid={`detail-${k.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
        <span className="text-[#5a6577]">{k}</span>
        <span className="min-w-0 break-all text-[#101112]">{v}</span>
      </div>
    ))}
  </Card>
);

export const SkeletonRows = ({ n = 6 }) => (
  <Card className="divide-y divide-[#eef0f4]" testid="explorer-skeleton">
    {Array.from({ length: n }, (_, i) => <div key={i} className="px-5 py-4"><span className="block h-4 animate-pulse rounded bg-[#eef0f4]" /></div>)}
  </Card>
);
