import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Globe, MapPin, Search } from "lucide-react";
import { api } from "@/lib/api";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const SECTIONS = [
  ["introduction", "About the role"],
  ["responsibilities", "Responsibilities"],
  ["requirements", "Requirements"],
  ["nice_to_have", "Nice to have"],
  ["benefits", "Benefits"],
  ["hiring_process", "Hiring process"],
];

const Lines = ({ text }) => {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  return lines.length > 1 ? (
    <ul className="list-disc space-y-1.5 pl-5 marker:text-[#9c75ff]">{lines.map((l, i) => <li key={i}>{l.replace(/^[-•*]\s*/, "")}</li>)}</ul>
  ) : (
    <p>{lines[0]}</p>
  );
};

const JobDialog = ({ job, onClose }) => (
  <Dialog open={!!job} onOpenChange={(o) => !o && onClose()}>
    <DialogContent data-testid="job-dialog" className="max-h-[88vh] max-w-[760px] overflow-y-auto rounded-[24px] border-white/10 bg-[#130e1d] text-white">
      {job && (
        <>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9c75ff]">{job.team}</p>
          <DialogTitle className="font-display text-[28px] font-bold">{job.title}</DialogTitle>
          <DialogDescription className="text-white/55">{[...new Set([job.location, job.workplace, job.employment].filter(Boolean))].join(" · ")}</DialogDescription>
          <div className="mt-2 space-y-6 text-[15px] leading-[1.7] text-white/75">
            {SECTIONS.filter(([k]) => job[k]).map(([k, label]) => (
              <section key={k}>
                <h3 className="mb-2 font-display text-[18px] font-semibold text-white">{label}</h3>
                <Lines text={job[k]} />
              </section>
            ))}
          </div>
          {job.application_email && (
            <a href={`mailto:${job.application_email}?subject=${encodeURIComponent(job.title)}`} data-testid="job-apply-button" className="btn-primary mt-4 w-fit rounded-full px-7 py-3.5 font-display font-semibold">
              Apply via {job.application_email}
            </a>
          )}
        </>
      )}
    </DialogContent>
  </Dialog>
);

export default function Careers() {
  const [res, setRes] = useState(null);
  const [q, setQ] = useState("");
  const [team, setTeam] = useState("");
  const [workplace, setWorkplace] = useState("");
  const [open, setOpen] = useState(null);

  useEffect(() => {
    api.get("/careers/jobs").then((r) => setRes(r.data)).catch(() => setRes({ items: [] }));
  }, []);

  const jobs = useMemo(() => res?.items || [], [res]);
  const teams = [...new Set(jobs.map((j) => j.team).filter(Boolean))];
  const workplaces = [...new Set(jobs.map((j) => j.workplace).filter(Boolean))];
  const view = useMemo(() => {
    const n = q.trim().toLowerCase();
    return jobs.filter((j) => (!team || j.team === team) && (!workplace || j.workplace === workplace) && (!n || `${j.title} ${j.team} ${j.location}`.toLowerCase().includes(n)));
  }, [jobs, q, team, workplace]);

  const select = "rounded-[10px] border border-white/10 bg-[#090610] px-3 py-3 text-[14px] focus:border-[#9c75ff] focus:outline-none";

  return (
    <div data-testid="careers-page">
      <section className="container-o grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#9c75ff]">Careers at Orderly</p>
          <h1 data-testid="careers-hero-title" className="rise mt-5 font-condensed text-[56px] font-extrabold leading-[0.92] tracking-[-0.03em] md:text-[88px]">
            Build the next chapter of <span className="text-[#9c75ff]">DeFi.</span>
          </h1>
          <p className="mt-6 max-w-[520px] text-[17px] leading-[1.6] text-white/70">Help shape the infrastructure behind the next generation of trading. Bring your perspective. Build with Orderly.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#open-roles" data-testid="careers-explore-roles-button" className="btn-primary rounded-full px-7 py-4 font-display font-semibold">Explore open roles</a>
            <Link to="/team" data-testid="careers-meet-team-button" className="btn-outline rounded-full px-7 py-4 font-display font-semibold">Meet the team</Link>
          </div>
        </div>
        <img src="/images/careers-hero.png" alt="" className="mx-auto w-full max-w-[520px]" />
      </section>

      <section className="border-y border-white/10 bg-[#0d0a15] py-20" data-testid="careers-culture">
        <div className="container-o grid gap-8 md:grid-cols-2">
          <h2 className="font-display text-[36px] font-bold leading-[1.1] md:text-[52px]">
            Different perspectives.
            <br />
            <span className="text-[#9c75ff]">A shared ambition.</span>
          </h2>
          <p className="self-end text-[17px] leading-[1.7] text-white/70">
            We’re building omnichain orderbook infrastructure that connects liquidity and gives builders the tools to create their own exchanges. There’s more to build — and more than one way to make your mark.
          </p>
        </div>
      </section>

      <section id="open-roles" className="container-o scroll-mt-28 py-20" data-testid="careers-roles">
        <h2 className="font-display text-[36px] font-bold md:text-[52px]">Find your place.</h2>
        <p className="mt-2 text-white/60">Explore opportunities at Orderly.</p>
        <div className="mt-10 grid gap-4 rounded-[20px] border border-white/10 bg-[#130e1d] p-5 md:grid-cols-[1fr_190px_190px]">
          <label className="flex flex-col gap-2 text-[14px] font-semibold">
            Find your role
            <span className="flex items-center gap-2 rounded-[10px] border border-white/10 bg-[#090610] px-3 focus-within:border-[#9c75ff]">
              <Search className="h-4 w-4 text-white/40" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roles, teams or locations" data-testid="careers-search-input" className="w-full bg-transparent py-3 text-[14px] font-normal focus:outline-none" />
            </span>
          </label>
          <label className="flex flex-col gap-2 text-[14px] font-semibold">
            Team
            <select value={team} onChange={(e) => setTeam(e.target.value)} data-testid="careers-team-select" className={select}>
              <option value="">All teams</option>
              {teams.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-[14px] font-semibold">
            Workplace
            <select value={workplace} onChange={(e) => setWorkplace(e.target.value)} data-testid="careers-workplace-select" className={select}>
              <option value="">All workplaces</option>
              {workplaces.map((w) => <option key={w}>{w}</option>)}
            </select>
          </label>
        </div>
        {!res ? (
          <p className="py-14 text-center text-white/55" role="status" data-testid="careers-loading">Loading open roles…</p>
        ) : view.length === 0 ? (
          <p className="py-14 text-center font-display text-[18px] text-white/60" data-testid="careers-empty">No open roles right now</p>
        ) : (
          <>
            <p className="mt-6 text-[14px] text-white/55" data-testid="careers-count">{view.length} open role{view.length === 1 ? "" : "s"}</p>
            <ul className="mt-4">
              {view.map((j) => (
                <li key={j.id}>
                  <button type="button" onClick={() => setOpen(j)} data-testid={`job-row-${j.slug}`} className="grid w-full gap-3 border-b border-white/10 px-3 py-6 text-left transition-colors hover:bg-white/[0.03] md:grid-cols-[1fr_auto] md:items-center">
                    <span>
                      <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#9c75ff]">{j.team}</span>
                      <span className="mt-1 block font-display text-[22px] font-semibold">{j.title}</span>
                    </span>
                    <span className="flex flex-wrap gap-5 text-[14px] text-white/60">
                      <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{j.location}</span>
                      {j.workplace !== j.location && <span className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" />{j.workplace}</span>}
                      <span className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" />{j.employment}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <JobDialog job={open} onClose={() => setOpen(null)} />
    </div>
  );
}
