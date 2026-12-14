import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { fmtUsd, fmtInt } from "@/lib/format";
import { useDemoWallet } from "@/components/site/DemoWallet";
import { Eyebrow } from "@/components/one/Bits";

const EMPTY = { wallet: "", full_name: "", email: "", telegram: "", reason: "", region: "", channels: [], links: "" };
const input = "mt-1.5 w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#9c75ff]";

const check1 = (f) => {
  const e = {};
  if (f.full_name.trim().length < 2) e.full_name = "Enter your full name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Enter a valid email address";
  if (!/^@[A-Za-z][A-Za-z0-9_]{4,31}$/.test(f.telegram.trim())) e.telegram = "Enter a valid Telegram handle, e.g. @yourhandle (5-32 characters)";
  if (f.wallet.trim() && !/^(0x[a-fA-F0-9]{40}|[1-9A-HJ-NP-Za-km-z]{32,44})$/.test(f.wallet.trim())) e.wallet = "Enter a valid EVM or Solana address";
  return e;
};
const check2 = (f) => {
  const e = {};
  if (f.reason.trim().length < 20) e.reason = "Tell us a bit more (at least 20 characters)";
  if (!f.region) e.region = "Select your region";
  if (!f.channels.length) e.channels = "Select at least one distribution channel";
  return e;
};

const Field = ({ label, name, err, hint, children }) => (
  <label className="block" data-testid={`boosted-field-${name}`}>
    <span className="text-[13px] font-medium text-white/80">{label}</span>
    {children}
    {err ? <span className="mt-1 block text-[12px] text-[#ff5c8a]" data-testid={`boosted-error-${name}`}>{err}</span> : hint && <span className="mt-1 block text-[12px] text-white/40">{hint}</span>}
  </label>
);

const Step1 = ({ f, set, err, onWallet }) => (
  <div className="space-y-5" data-testid="boosted-step-1">
    <Field label={<>Wallet address <span className="text-white/40">(optional)</span></>} name="wallet" err={err.wallet} hint="If you plan to earn as a distributor, add the wallet you will use.">
      <div className="flex gap-2">
        <input value={f.wallet} onChange={(e) => set("wallet", e.target.value)} placeholder="Connect wallet to fill automatically" data-testid="boosted-input-wallet" className={`${input} ${err.wallet ? "border-[#ff5c8a]" : "border-white/15"}`} />
        <button type="button" onClick={onWallet} data-testid="boosted-connect-wallet" className="mt-1.5 shrink-0 rounded-xl border border-white/20 px-4 text-[13px] hover:border-white">Connect</button>
      </div>
    </Field>
    <Field label="Full name" name="full_name" err={err.full_name}><input value={f.full_name} onChange={(e) => set("full_name", e.target.value)} placeholder="Jane Doe" data-testid="boosted-input-full_name" className={`${input} ${err.full_name ? "border-[#ff5c8a]" : "border-white/15"}`} /></Field>
    <Field label="Email" name="email" err={err.email}><input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="you@company.com" data-testid="boosted-input-email" className={`${input} ${err.email ? "border-[#ff5c8a]" : "border-white/15"}`} /></Field>
    <Field label="Telegram handle" name="telegram" err={err.telegram} hint="We use Telegram to follow up on applications."><input value={f.telegram} onChange={(e) => set("telegram", e.target.value)} placeholder="@yourhandle" data-testid="boosted-input-telegram" className={`${input} ${err.telegram ? "border-[#ff5c8a]" : "border-white/15"}`} /></Field>
  </div>
);

const Step2 = ({ f, set, err, opts }) => (
  <div className="space-y-5" data-testid="boosted-step-2">
    <Field label="Why do you want to be a boosted distributor?" name="reason" err={err.reason}><textarea rows={4} value={f.reason} onChange={(e) => set("reason", e.target.value)} placeholder="Tell us about your audience and the builders you can reach" data-testid="boosted-input-reason" className={`${input} ${err.reason ? "border-[#ff5c8a]" : "border-white/15"}`} /></Field>
    <Field label="Location / region" name="region" err={err.region}>
      <select value={f.region} onChange={(e) => set("region", e.target.value)} data-testid="boosted-input-region" className={`${input} ${err.region ? "border-[#ff5c8a]" : "border-white/15"} bg-[#0d0b14]`}>
        <option value="">Select your region</option>
        {opts.regions.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
    </Field>
    <div data-testid="boosted-field-channels">
      <p className="text-[13px] font-medium text-white/80">Which channels do you use to reach builders?</p>
      <p className="text-[12px] text-white/40">Select all that apply.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {opts.channels.map((c, i) => {
          const on = f.channels.includes(c);
          return <button key={c} type="button" aria-pressed={on} onClick={() => set("channels", on ? f.channels.filter((x) => x !== c) : [...f.channels, c])} data-testid={`boosted-channel-${i}`} className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${on ? "bg-[#6700ce] text-white" : "border border-white/15 text-white/65 hover:text-white"}`}>{c}</button>;
        })}
      </div>
      {err.channels && <span className="mt-1 block text-[12px] text-[#ff5c8a]" data-testid="boosted-error-channels">{err.channels}</span>}
    </div>
    <Field label="Drop links to your channels (optional)" name="links" err={err.links}><textarea rows={2} value={f.links} onChange={(e) => set("links", e.target.value)} placeholder="https://x.com/yourhandle, https://t.me/yourchannel" data-testid="boosted-input-links" className={`${input} border-white/15`} /></Field>
  </div>
);

const Thanks = ({ name }) => (
  <div className="rounded-3xl border border-[#1DF6B5]/30 bg-[#1DF6B5]/[0.05] p-8 md:p-12" data-testid="boosted-success" role="status">
    <CheckCircle2 className="h-8 w-8 text-[#1DF6B5]" />
    <p className="mt-4 font-mono text-[12px] uppercase tracking-[0.16em] text-[#1DF6B5]">Application received</p>
    <h2 className="mt-2 font-display text-[28px] font-bold md:text-[38px]">Thanks, {name || "there"}. Your application is saved.</h2>
    <p className="mt-3 max-w-[560px] text-white/60">Your application is stored in this app's database only and is not sent to Orderly.</p>
    <h3 className="mt-8 font-display text-[18px] font-semibold">What happens next</h3>
    <ol className="mt-3 space-y-2 text-[14px] text-white/70">
      <li>1. Application received: your details are on file.</li>
      <li>2. We review for eligibility: your audience and channels get a look.</li>
      <li>3. If it's a fit, we reach out on Telegram to get you started at Platinum.</li>
    </ol>
    <div className="mt-8 flex flex-wrap gap-3">
      <Link to="/one" data-testid="boosted-back-to-one" className="rounded-full bg-[#6700ce] px-6 py-3 font-display font-semibold">Back to Orderly One</Link>
      <Link to="/docs/introduction/orderly-one/vanguard-distributor-program" data-testid="boosted-program-docs" className="rounded-full border border-white/20 px-6 py-3 font-display font-semibold hover:border-white">Read the distributor program docs</Link>
    </div>
  </div>
);

export default function OneBoosted() {
  const wallet = useDemoWallet();
  const { data: opts } = useApi("/one/boosted-applications/options");
  const { data: s } = useApi("/stats");
  const { data: b } = useApi("/board/stats", { period: "30d" });
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState({});
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [fail, setFail] = useState("");
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); };
  const next = () => { const e = check1(f); setErr(e); if (!Object.keys(e).length) setStep(2); };
  const submit = async (ev) => {
    ev.preventDefault();
    if (step === 1) return next();
    const e = { ...check1(f), ...check2(f) };
    setErr(e); setFail("");
    if (Object.keys(e).length) { if (Object.keys(check1(f)).length) setStep(1); return; }
    setBusy(true);
    try {
      const r = await api.post("/one/boosted-applications", { ...f, wallet: f.wallet || null, links: f.links || null });
      setDone(r.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (x) {
      const d = x.response?.data?.detail;
      if (Array.isArray(d)) {
        const m = Object.fromEntries(d.map((i) => [i.loc?.[1], i.msg.replace(/^Value error, /, "")]));
        setErr(m); if (m.full_name || m.email || m.telegram || m.wallet) setStep(1);
      } else setFail("Submission failed. Please try again.");
    } finally { setBusy(false); }
  };
  return (
    <div className="container-o grid gap-12 py-14 md:py-20 lg:grid-cols-[1fr_1.1fr]" data-testid="one-boosted-page">
      <div>
        <Eyebrow>Applications open</Eyebrow>
        <h1 className="rise mt-5 font-display text-[38px] font-bold leading-tight md:text-[56px]">Get paid to bring Builders to <span className="text-[#9c75ff]">Orderly</span>.</h1>
        <p className="mt-4 max-w-[520px] text-white/60">Boosted distributors start at the Platinum tier and work closely with the Orderly team. If you know teams who want to launch a DEX, apply below. It takes about two minutes.</p>
        <div className="mt-8 grid grid-cols-3 gap-3" data-testid="boosted-stats">
          {[["DEXs powered", fmtInt(b?.total?.allTime)], ["Cumulative volume", fmtUsd(s?.total_volume)], ["Chains supported", fmtInt(s?.chains)]].map(([l, v]) => (
            <div key={l} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4"><p className="text-[11px] text-white/45">{l}</p><p className="mt-1 font-display text-[20px] font-semibold">{v}</p></div>
          ))}
        </div>
      </div>
      <div>
        {done ? <Thanks name={done.full_name.split(" ")[0]} /> : (
          <form onSubmit={submit} noValidate className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 md:p-8" data-testid="boosted-form">
            <ol className="mb-6 flex gap-2 text-[12px]" data-testid="boosted-progress">
              {["Your details", "A few quick questions", "Done"].map((l, i) => <li key={l} className={`flex-1 border-t-2 pt-2 ${i + 1 <= step ? "border-[#9c75ff] text-white" : "border-white/10 text-white/40"}`}>{l}</li>)}
            </ol>
            {step === 1 ? <Step1 f={f} set={set} err={err} onWallet={wallet} /> : <Step2 f={f} set={set} err={err} opts={opts || { regions: [], channels: [] }} />}
            {fail && <p className="mt-4 text-[13px] text-[#ff5c8a]" role="alert" data-testid="boosted-submit-error">{fail}</p>}
            <div className="mt-7 flex gap-3">
              {step === 2 && <button type="button" onClick={() => setStep(1)} data-testid="boosted-back" className="rounded-full border border-white/20 px-6 py-3 font-semibold hover:border-white">Back</button>}
              <button type="submit" disabled={busy} data-testid={step === 1 ? "boosted-continue" : "boosted-submit"} className="flex-1 rounded-full bg-[#6700ce] px-6 py-3 font-display font-semibold transition-colors hover:bg-[#7c1ff0] disabled:opacity-60">{step === 1 ? "Continue" : busy ? "Submitting..." : "Submit application"}</button>
            </div>
            <p className="mt-4 text-[11px] text-white/40">By submitting you agree that we may store these details to review your application. They are kept in this app only.</p>
          </form>
        )}
      </div>
    </div>
  );
}
