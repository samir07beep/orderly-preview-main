import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { useApi, ago, short } from "@/hooks/useApi";
import { Box, ErrorNote, Loading, MockButton, Pills, Prose } from "@/components/site/Bits";
import { WalletDialog } from "@/components/trade/WalletDialog";

const STATE = { active: "bg-[#1DF6B5]/15 text-[#1DF6B5]", closed: "bg-[#6700ce]/25 text-[#c5a8ff]", pending: "bg-white/10 text-white/60" };
const State = ({ s }) => <span data-testid="proposal-state" className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium capitalize ${STATE[s] || STATE.pending}`}>{s}</span>;
const vp = (v) => (v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(1)}K` : (v || 0).toFixed(2));
const when = (p) => (p.state === "closed" ? `Ended ${ago(p.end)}` : p.state === "pending" ? `Starts ${ago(p.start)}` : `Ends ${ago(p.end)}`);

const Header = ({ space }) => (
  <Box className="flex flex-wrap items-center gap-5 p-6" testid="gov-space">
    <img src="/brand-assets/Orderly-Icon.png" alt="" className="h-14 w-14 rounded-full" />
    <div className="flex-1">
      <h1 className="font-display text-[30px] font-bold md:text-[38px]">{space?.name || "Orderly"} Governance</h1>
      <p className="text-[13px] text-white/55">orderlygov.eth · {space?.proposals ?? "—"} proposals · {space?.followers ?? "—"} followers · {space?.about}</p>
    </div>
    <a href="https://snapshot.box/#/s:orderlygov.eth" target="_blank" rel="noopener noreferrer" className="text-[13px] text-[#9c75ff]">Powered by Snapshot</a>
  </Box>
);

export default function Governance() {
  const [state, setState] = useState("all");
  const { data, error, loading, fetching } = useApi("/governance/proposals", { state });
  return (
    <div className="container-o py-12 md:py-16" data-testid="governance-page">
      <Header space={data?.space} />
      <div className="mb-5 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[22px] font-semibold">Proposals</h2>
        <Pills options={[["all", "All"], ["active", "Active"], ["pending", "Pending"], ["closed", "Closed"]]} value={state} onChange={setState} testid="gov-filter" />
      </div>
      {error && !data ? <ErrorNote testid="gov-error" /> : loading ? <Loading h={300} /> : !data.items.length ? <Box className="px-6 py-12 text-center text-white/55" testid="gov-empty">No proposals</Box> : (
        <div className={`space-y-3 transition-opacity ${fetching ? "opacity-40" : ""}`} data-testid="gov-list" aria-busy={fetching}>
          {data.items.map((p, i) => {
            const top = Math.max(...p.scores, 0);
            const leaders = top ? p.choices.filter((_, k) => p.scores[k] === top) : [];
            const lead = leaders.length ? `${leaders[0]}${leaders.length > 1 ? ` +${leaders.length - 1} tied` : ""}` : null;
            return (
              <Link key={p.id} to={`/governance/${p.id}`} data-testid={`proposal-card-${i}`} data-state={p.state} className="block rounded-2xl border border-white/10 bg-[#130e1d] p-5 transition-colors hover:border-[#6700ce]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-white/50"><span>by {short(p.author)}</span><State s={p.state} /></div>
                <h3 className="mt-2 font-display text-[18px] font-semibold" data-testid={`proposal-card-${i}-title`}>{p.title}</h3>
                <p className="mt-2 flex flex-wrap gap-x-4 text-[13px] text-white/55">
                  <span data-testid={`proposal-card-${i}-end`}>{when(p)} · {new Date(p.end * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  <span data-testid={`proposal-card-${i}-votes`}>{p.votes} vote{p.votes === 1 ? "" : "s"}</span>
                  {lead && <span>Leading: {lead}</span>}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

const Results = ({ p }) => {
  const rows = p.choices.map((c, i) => [c, p.scores[i] || 0]).sort((a, b) => b[1] - a[1]);
  return (
    <Box className="p-6" testid="proposal-results">
      <h2 className="mb-4 font-display text-[18px] font-semibold">{p.state === "closed" ? "Final results" : "Current results"}</h2>
      <div className="space-y-3">
        {rows.map(([c, s], i) => {
          const key = i;
          const pct = p.scores_total ? (s / p.scores_total) * 100 : 0;
          return (
            <div key={key} data-testid={`result-${i}`}>
              <div className="mb-1 flex justify-between gap-3 text-[13px]"><span className="font-medium">{c}</span><span className="text-white/60">{vp(s)} ORDER · {pct.toFixed(2)}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#6700ce]" style={{ width: `${pct}%` }} /></div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-[12px] text-white/45">{p.type === "approval" ? "Approval voting — each voter may approve multiple choices, so totals can exceed 100%." : "Single-choice voting"}</p>
    </Box>
  );
};

export const ProposalDetail = () => {
  const { id } = useParams();
  const { data: p, error } = useApi(`/governance/proposals/${id}`);
  const [picked, setPicked] = useState([]);
  const [wallet, setWallet] = useState(false);
  const toggle = (i) => setPicked((cur) => (p.type === "approval" ? (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]) : [i]));
  const choiceLabel = (c) => (Array.isArray(c) ? c.map((n) => p.choices[n - 1]).join(", ") : typeof c === "number" ? p.choices[c - 1] : JSON.stringify(c));
  return (
    <div className="container-o py-10 md:py-14" data-testid="proposal-page">
      <Link to="/governance" data-testid="proposal-back" className="mb-6 inline-flex items-center gap-2 text-[13px] text-white/60 hover:text-white"><ArrowLeft className="h-4 w-4" /> Proposals</Link>
      {error ? (error === 404 ? <Box className="px-6 py-16 text-center text-white/70" testid="proposal-not-found">Proposal not found</Box> : <ErrorNote />) : !p ? <Loading h={300} /> : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <div>
              <h1 className="font-display text-[28px] font-bold md:text-[36px]" data-testid="proposal-title">{p.title}</h1>
              <p className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-white/55"><State s={p.state} /> by {short(p.author)} · {when(p)}</p>
            </div>
            <Box className="p-6" testid="proposal-body-box"><Prose html={p.body_html} testid="proposal-body" /></Box>
            {p.state === "active" && (
              <Box className="p-6" testid="proposal-vote">
                <h2 className="mb-4 font-display text-[18px] font-semibold">Cast your vote</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {p.choices.map((c, i) => (
                    <button key={i} type="button" onClick={() => toggle(i)} aria-pressed={picked.includes(i)} data-testid={`vote-choice-${i}`} className={`flex items-center justify-between rounded-full border px-4 py-2.5 text-[14px] ${picked.includes(i) ? "border-[#6700ce] bg-[#6700ce]/20" : "border-white/15 hover:border-white/40"}`}>{c}{picked.includes(i) && <Check className="h-4 w-4" />}</button>
                  ))}
                </div>
                <MockButton onClick={() => setWallet(true)} testid="vote-submit" className="mt-4 w-full">Vote</MockButton>
              </Box>
            )}
            <Box className="overflow-hidden" testid="proposal-voters">
              <h2 className="border-b border-white/10 px-5 py-4 font-display text-[16px] font-semibold">Votes <span className="text-white/45">{p.votes}</span>{p.votes > p.voters.length && <span className="ml-2 text-[12px] font-normal text-white/45">showing top {p.voters.length} by voting power</span>}</h2>
              {!p.voters.length ? <p className="px-5 py-8 text-center text-[13px] text-white/50">No votes yet</p> : p.voters.map((v, i) => (
                <div key={v.voter} className="grid grid-cols-[1fr_auto] gap-3 border-b border-white/5 px-5 py-3 text-[13px] last:border-b-0 sm:grid-cols-[160px_1fr_auto]" data-testid={`voter-${i}`}>
                  <a href={`https://snapshot.box/#/profile/${v.voter}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[#9c75ff]">{short(v.voter)}</a>
                  <span className="hidden truncate text-white/70 sm:block">{choiceLabel(v.choice)}</span>
                  <span className="text-right text-white/60">{vp(v.vp)} ORDER</span>
                </div>
              ))}
            </Box>
          </div>
          <aside className="min-w-0 space-y-6">
            <Box className="space-y-2 p-6 text-[13px]" testid="proposal-info">
              <h2 className="mb-2 font-display text-[16px] font-semibold">Information</h2>
              <div className="flex justify-between"><span className="text-white/50">Voting system</span><span className="capitalize">{p.type}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Start</span><span>{new Date(p.start * 1000).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-white/50">End</span><span>{new Date(p.end * 1000).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Snapshot</span><span>{p.snapshot}</span></div>
            </Box>
            <Results p={p} />
          </aside>
        </div>
      )}
      <WalletDialog open={wallet} onOpenChange={setWallet} />
    </div>
  );
};
