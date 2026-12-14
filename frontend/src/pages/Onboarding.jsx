import { useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useDemoWallet } from "@/components/site/DemoWallet";
import { FaqList, TextLink } from "@/components/site/FaqList";

const OO = "/one";
const GET_STARTED = "wallet";

const PATHS = [
  { tag: "No-code", title: "No-code solution", body: "Make a ready-made trading frontend your own. Add your brand, configure the template, and deploy.", best: "A quick launch without frontend development", rows: [["Customization", "Your branding and the template’s built-in options"], ["Development", "No coding required"], ["How you launch", "Choose frontend setup in Orderly One, then configure and deploy"]], ctas: [["Get started", GET_STARTED]] },
  { tag: "SDK integration", title: "Build with SDKs", body: "Shape the interface and trading flows around your users. Connect your frontend to Orderly with our SDKs.", best: "A custom experience with development resources", rows: [["Customization", "Full control over your frontend and user experience"], ["Development", "You build and integrate, with guides, examples, and AI tools"], ["How you launch", "Onboard in Orderly One, then build, test, and deploy your frontend"]], ctas: [["Explore the SDKs", "/docs/sdks/overview"], ["Explore MCP", "/docs/ai-agents/overview"]] },
];

const STEPS = [
  { n: "01", title: "Create your Builder profile", body: "Connect a wallet in Orderly One, verify ownership, and provide your Builder name and distributor code if you were referred.", cta: ["Create Builder profile", "wallet"] },
  { n: "02", title: "Set up your frontend", optional: true, body: "If you would like to launch with the no-code solution, choose a white-label template, add your branding, and configure the available frontend options in Orderly One. Skip this step if you’re building your own frontend with the SDKs.", cta: ["Set up your frontend", "wallet"] },
  { n: "03", title: "Set your fee model", body: "Choose the trading fee for your DEX. Review the base fees below before setting your rate.", cta: ["Understand fees and costs", "#builder-economics"] },
  { n: "04", title: "Set up revenue", body: "Pay the one-time $10 setup fee in USDC, USDT, or ORDER, then complete the wallet setup in Orderly One to receive your platform’s earnings. Use your existing wallet, or choose multisig delegation for shared control within your team.", cta: ["Set up revenue", "wallet"] },
  { n: "05", title: "Build and launch", body: "Use the Integration Checklist for user flows, authentication, deposits and withdrawals, order management, and testing. No-code Builders can finish configuring their DEX in Orderly One.", cta: ["Open the integration checklist", "/docs/build-on-omnichain/integration-checklist"] },
];

const TIERS = [
  { name: "Public", vol: "< $50M", stake: "< 100K", fee: "3.00", rebate: "0.00", mk: ["No programme marketing benefits"], ps: ["SDK access and documentation"] },
  { name: "Silver", vol: "$50M+", stake: "100K", fee: "2.75", rebate: "−0.05", mk: ["Launch retweet / quote tweet from Orderly"], ps: ["All Public benefits", "Builder Telegram support group"] },
  { name: "Gold", vol: "$200M+", stake: "300K", fee: "2.50", rebate: "−0.10", mk: ["All Silver benefits", "Co-marketing and social support", "Partner introductions"], ps: ["Sponsor referrals for Silver pricing, subject to requirements", "24/7 technical support with SLAs"] },
  { name: "Platinum", vol: "$750M+", stake: "3M", fee: "2.00", rebate: "−0.15", mk: ["All Gold benefits", "Joint campaigns", "Platinum Builder website badge"], ps: ["Sponsor referrals for Silver or Gold pricing, subject to requirements", "Dedicated account manager", "Product beta access"] },
  { name: "Diamond", vol: "$2B+", stake: "7M", fee: "1.00", rebate: "−0.20", mk: ["All Platinum benefits", "Flagship partner programme", "PR and paid media support"], ps: ["Sponsor referrals for Silver, Gold, or Platinum pricing, subject to requirements", "Dedicated support team", "Product advisory board seat"] },
];

const QUESTIONS = [
  { q: "Who is onboarding for?", a: "Onboarding is for teams launching their own trading platform, as well as API traders who want their own broker ID and custom fee settings. You don’t need to onboard to trade through an existing platform." },
  { q: "Is the $10 setup fee a subscription?", a: "No. It is a one-time fee paid during revenue setup in Orderly One. Complete the wallet setup to receive your platform’s earnings. Trading fees, custom development, and third-party operating costs are separate." },
  { q: "Do I need to stake ORDER to get started?", a: "No. ORDER staking is optional. You can start at the Public tier and qualify for lower base trading fees through monthly aggregate volume or ORDER staked. The higher qualifying tier applies." },
  { q: "Where do I manage Builder settings after setup?", a: "Manage your profile and fees in Orderly One after completing setup." },
  { q: "How do I know when my Builder profile is ready?", a: "Setup is fully automated. Once you’ve completed the required steps in Orderly One, your Builder profile is ready and you can continue building. There’s no need to wait for approval or a notification from the Orderly team." },
];

const aCls = (primary) => `inline-flex rounded-full px-5 py-2.5 font-display text-[15px] font-semibold transition-transform hover:-translate-y-0.5 ${primary ? "bg-white text-[#3f0086]" : "border border-white/80"}`;

const A = ({ href, children, primary, testid }) => {
  const wallet = useDemoWallet();
  if (href === "wallet") return <button type="button" onClick={wallet} data-testid={testid} className={aCls(primary)}>{children}</button>;
  if (href.startsWith("/")) return <Link to={href} data-testid={testid} className={aCls(primary)}>{children}</Link>;
  return <a href={href} {...(href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })} data-testid={testid} className={aCls(primary)}>{children}</a>;
};

const TestnetBtn = () => {
  const wallet = useDemoWallet();
  return <button type="button" onClick={wallet} data-testid="onboarding-testnet-register" className="text-[#9c75ff] underline underline-offset-4 hover:text-white">Register on Orderly One Testnet</button>;
};

const Collapse = ({ title, optional, children, testid }) => {
  const [on, setOn] = useState(false);
  return (
    <div className="rounded-[20px] border border-white/10 bg-[#130e1d]">
      <button type="button" onClick={() => setOn(!on)} aria-expanded={on} data-testid={testid} className="flex w-full items-center gap-3 px-6 py-5 text-left">
        <span className="flex-1 font-display text-[19px] font-semibold">{title}{optional && <span className="ml-3 rounded-full bg-white/10 px-2 py-0.5 align-middle font-mono text-[10px] uppercase text-white/60">Optional</span>}</span>
        <Plus className={`h-5 w-5 text-[#9c75ff] transition-transform ${on ? "rotate-45" : ""}`} />
      </button>
      {on && <div className="px-6 pb-6 text-[15px] leading-[1.7] text-white/65">{children}</div>}
    </div>
  );
};

const H2 = ({ children, id }) => <h2 id={id} className="scroll-mt-28 font-condensed text-[40px] font-extrabold uppercase leading-[0.95] tracking-[-0.02em] md:text-[64px]">{children}</h2>;

export default function Onboarding() {
  const [basis, setBasis] = useState("vol");
  const [openTier, setOpenTier] = useState(null);
  return (
    <div data-testid="onboarding-page">
      <section className="container-o grid items-center gap-10 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
        <div>
          <h1 data-testid="onboarding-hero-title" className="rise font-condensed text-[60px] font-extrabold uppercase leading-[0.9] tracking-[-0.03em] md:text-[88px]">
            Builder<br /><span className="text-[#9c75ff]">onboarding.</span>
          </h1>
          <p className="mt-6 max-w-[520px] text-[17px] leading-[1.6] text-white/70">Your step-by-step guide to launching a DEX on Orderly’s shared orderbook in 30 minutes.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <A href={GET_STARTED} primary testid="onboarding-get-started-button">Get started</A>
            <A href="#choose-path" testid="onboarding-learn-more-button">Learn more</A>
          </div>
        </div>
        <img src="/images/onboarding/launch-steps.png" alt="" className="mx-auto w-full max-w-[460px]" />
      </section>

      <section className="container-o py-14" id="choose-path" data-testid="onboarding-paths">
        <H2>Launch your own trading platform</H2>
        <p className="mt-5 max-w-[680px] text-[17px] text-white/60">Two ways to build your DEX. Choose the speed of a template or the freedom of a custom frontend.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {PATHS.map((p) => (
            <div key={p.title} data-testid={`onboarding-path-${p.tag.toLowerCase().replace(/\s+/g, "-")}`} className="flex flex-col rounded-[28px] border border-white/10 bg-[#130e1d] p-7 md:p-8">
              <span className="w-fit rounded-full bg-[#6700ce] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em]">{p.tag}</span>
              <h3 className="mt-5 font-display text-[30px] font-semibold">{p.title}</h3>
              <p className="mt-3 text-white/60">{p.body}</p>
              <div className="mt-6 rounded-[14px] bg-[#1f1530] p-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#9c75ff]">Best for</p>
                <p className="mt-1">{p.best}</p>
              </div>
              <dl className="mt-6 space-y-4 text-[14px]">
                {p.rows.map(([k, v]) => <div key={k} className="grid grid-cols-[120px_1fr] gap-3"><dt className="text-white/50">{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <div className="mt-auto flex flex-wrap gap-3 pt-8">{p.ctas.map(([l, h], i) => <A key={l} href={h} primary={i === 0}>{l}</A>)}</div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-[14px] text-white/55">Both paths start with onboarding on <TextLink href={OO}>Orderly One</TextLink> and connect to Orderly’s shared orderbook.</p>
      </section>

      <section className="bg-[#0d0a15] py-20" data-testid="onboarding-steps">
        <div className="container-o">
          <H2>Your onboarding steps.</H2>
          <ol className="mt-12 space-y-4">
            {STEPS.map((s) => (
              <li key={s.n} data-testid={`onboarding-step-${s.n}`} className="grid gap-4 rounded-[24px] border border-white/10 bg-[#130e1d] p-6 md:grid-cols-[110px_1fr_auto] md:items-center md:p-8">
                <span className="font-display text-[48px] font-bold leading-none text-[#9c75ff]">{s.n}</span>
                <div>
                  <h3 className="font-display text-[22px] font-semibold">{s.title}{s.optional && <span className="ml-3 rounded-full bg-white/10 px-2 py-0.5 align-middle font-mono text-[10px] uppercase text-white/60">Optional</span>}</h3>
                  <p className="mt-2 max-w-[680px] text-[15px] leading-[1.65] text-white/60">{s.body}</p>
                </div>
                <A href={s.cta[1]} testid={`onboarding-step-${s.n}-cta`}>{s.cta[0]}</A>
              </li>
            ))}
          </ol>
          <div className="mt-6 space-y-4">
            <Collapse title="Test your setup on Testnet" optional testid="onboarding-testnet-toggle">
              Want to test your setup more thoroughly in a test environment? Register separately on Orderly One Testnet. Mainnet and Testnet registrations are separate. Registering on Mainnet does not automatically register your Builder on Testnet.
              <div className="mt-4"><TestnetBtn /></div>
            </Collapse>
            <Collapse title="Get help with your launch plan" optional testid="onboarding-help-toggle">
              <p>Reach out whenever you need help with your launch.</p>
              <ul className="mt-3 space-y-1.5">
                <li>BD &amp; partnerships: <TextLink href="mailto:hello@orderly.network">hello@orderly.network</TextLink></li>
                <li>Technical &amp; integration support: <TextLink href="mailto:devrel@orderly.network">devrel@orderly.network</TextLink></li>
                <li>Discord: <TextLink href="https://discord.com/invite/orderlynetwork">Orderly Discord</TextLink></li>
                <li>Telegram: <TextLink href="https://t.me/Orderly_Discussions">Orderly Discussions</TextLink></li>
              </ul>
            </Collapse>
          </div>
          <div className="mt-6"><TextLink href="/docs/introduction/getting-started/builder-onboarding">Full onboarding docs</TextLink></div>
          <div className="mt-8">
            <Collapse title="How long does onboarding take?" testid="onboarding-duration-toggle">
              <dl className="grid gap-3 sm:grid-cols-2">
                {[["Choose path and create profile", "Immediate"], ["Revenue setup", "Immediate"], ["No-code DEX launch", "From under 30 min; custom domains may take longer"], ["Custom SDK / API launch", "Depends on build scope"]].map(([k, v]) => (
                  <div key={k} className="rounded-[12px] bg-[#1f1530] p-4"><dt className="text-white/50">{k}</dt><dd className="mt-1 text-white">{v}</dd></div>
                ))}
              </dl>
            </Collapse>
          </div>
        </div>
      </section>

      <section className="container-o py-20" id="builder-economics" data-testid="onboarding-economics">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-[28px] bg-[#6700ce] p-7 md:p-9">
            <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-white/70">What it costs</p>
            <h3 className="mt-4 font-display text-[28px] font-bold">One-time setup fee · $10</h3>
            <p className="mt-3 text-white/80">Creating your Builder profile is free. Pay the one-time $10 fee during revenue setup, then complete the wallet setup in Orderly One to receive your platform’s earnings. The same fee applies to both no-code and SDK builders.</p>
            <h4 className="mt-7 font-display text-[20px] font-semibold">Ongoing base fees</h4>
            <p className="mt-2 text-white/80">Orderly charges a base fee on each trade, based on your tier. You set the trading fees on your platform, subject to that base fee.</p>
            <a href="#builder-tiers" className="mt-4 inline-block font-semibold underline underline-offset-4">View Builder Staking Programme</a>
            <p className="mt-4 text-[13px] text-white/65">Custom development and third-party operating costs are separate.</p>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-[#130e1d] p-7 md:p-9">
            <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#9c75ff]">How you earn</p>
            <h3 className="mt-4 font-display text-[28px] font-bold">Earn from trading on your platform</h3>
            <p className="mt-3 text-white/65">Set your trading fees and earn the difference above Orderly’s base fee. Your revenue depends on your fee margin and the trading volume your platform generates.</p>
            <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.1em] text-white/45">Diamond tier example · Taker fees in bps</p>
            <div className="mt-3 flex flex-wrap items-end gap-3 font-display" data-testid="onboarding-fee-example">
              {[["5.00", "Trader fee"], ["−"], ["1.00", "Orderly base fee"], ["="], ["4.00", "Builder margin"]].map(([v, l], i) => l ? (
                <div key={i}><p className="text-[34px] font-bold">{v}</p><p className="text-[12px] text-white/50">{l}</p></div>
              ) : <span key={i} className="pb-6 text-[28px] text-white/40">{v}</span>)}
            </div>
            <p className="mt-6 text-white/70">At that margin, $1 million in taker trading volume generates <strong className="text-white">$400 in builder revenue</strong>, before your operating costs.</p>
          </div>
        </div>
      </section>

      <section className="container-o pb-20" id="builder-tiers" data-testid="onboarding-tiers">
        <H2>Builder Staking Programme</H2>
        <p className="mt-5 max-w-[720px] text-white/60">ORDER staking is optional. Start at Public, then qualify for lower base fees through monthly aggregate volume or ORDER staked. The higher qualifying tier applies.</p>
        <div className="mt-8 flex w-fit gap-1 rounded-full bg-[#130e1d] p-1">
          {[["vol", "Monthly volume"], ["stake", "ORDER staked"]].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setBasis(k)} data-testid={`tiers-basis-${k}`} className={`rounded-full px-5 py-2 text-[14px] ${basis === k ? "bg-[#6700ce]" : "text-white/60 hover:text-white"}`}>{l}</button>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-white/50">1 bps = 0.01% · Showing {basis === "vol" ? "monthly aggregate volume" : "ORDER staked"} thresholds.</p>
        <div className="no-scrollbar mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[14px]" data-testid="tiers-table">
            <thead className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/50">
              <tr><th className="p-4">Tier</th><th className="p-4">{basis === "vol" ? "Monthly aggregate volume" : "ORDER staked"}</th><th className="p-4">Base taker fee (bps)</th><th className="p-4">Maker rebate cap (bps)</th><th className="p-4">Tier benefits</th></tr>
            </thead>
            <tbody>
              {TIERS.map((t, i) => (
                <tr key={t.name} className="border-t border-white/10 align-top" data-testid={`tier-row-${t.name.toLowerCase()}`}>
                  <td className="p-4"><span className="flex items-center gap-3 font-display text-[17px] font-semibold"><img src={`/images/builder-tiers/tier-${t.name.toLowerCase()}.png`} alt="" className="h-8 w-8" />{t.name}</span></td>
                  <td className="p-4 font-mono">{basis === "vol" ? t.vol : t.stake}</td>
                  <td className="p-4 font-mono">{t.fee}</td>
                  <td className="p-4 font-mono">{t.rebate}</td>
                  <td className="p-4">
                    <button type="button" onClick={() => setOpenTier(openTier === i ? null : i)} aria-expanded={openTier === i} data-testid={`tier-benefits-${t.name.toLowerCase()}`} className="flex items-center gap-1.5 text-[#9c75ff]">Benefits <Plus className={`h-4 w-4 transition-transform ${openTier === i ? "rotate-45" : ""}`} /></button>
                    {openTier === i && (
                      <div className="mt-3 space-y-3 text-[13px] text-white/65">
                        <div><p className="font-semibold text-white">Marketing</p><ul className="mt-1 list-disc pl-4">{t.mk.map((x) => <li key={x}>{x}</li>)}</ul></div>
                        <div><p className="font-semibold text-white">Product &amp; support</p><ul className="mt-1 list-disc pl-4">{t.ps.map((x) => <li key={x}>{x}</li>)}</ul></div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-6 space-y-1.5 text-[13px] text-white/50">
          <li>Monthly aggregate volume includes the Builder and direct Builder referrals. Daily snapshots determine eligibility.</li>
          <li>Distributor or strategic tier assignments act as a floor. A higher tier can still apply after the next daily refresh.</li>
          <li>Negative rates are protocol-funded rebate caps when a negative maker fee is passed to the trader. They are not Builder revenue.</li>
        </ul>
        <p className="mt-4 text-[13px] text-white/50"><TextLink href="/docs/introduction/trade-on-orderly/trading-basics/trading-fees#builder-staking-programme">Read the full staking and fee rules</TextLink> · Last checked September 7, 2026.</p>
      </section>

      <section className="container-o pb-20" data-testid="onboarding-questions">
        <H2>Common questions</H2>
        <div className="mt-10"><FaqList items={QUESTIONS} testid="onboarding-faq" /></div>
      </section>

      <section className="container-o py-16 text-center" data-testid="onboarding-cta">
        <h2 className="font-condensed text-[48px] font-extrabold uppercase leading-none md:text-[88px]">Your DEX starts here.</h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <A href={GET_STARTED} primary testid="onboarding-cta-get-started">Get started</A>
          <A href="/docs/build-on-omnichain/partner-support" testid="onboarding-cta-talk">Talk to the Builder team</A>
        </div>
      </section>
    </div>
  );
}
