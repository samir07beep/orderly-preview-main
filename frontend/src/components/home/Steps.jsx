import { Link } from "react-router-dom";
import { Reveal } from "@/components/site/Reveal";

const STEPS = [
  { n: 1, title: "Connect", body: <>Plug into Orderly’s shared orderbook via <span className="underline decoration-[#9c75ff] underline-offset-4">SDK or low-code setup</span>.</> },
  { n: 2, title: "Customize", body: "Brand it, set fees, choose your chain. Your exchange, your rules." },
  { n: 3, title: "Earn", body: "Every trade on your frontend = revenue to you. Day one." },
];

export const Steps = () => (
  <section data-testid="steps-section" className="container-o py-24 md:py-32">
    <Reveal as="h2" className="text-center font-display text-[36px] font-bold leading-[1.05] tracking-[-0.02em] md:text-[60px]">
      From zero to a live DEX in 30 minutes
    </Reveal>
    <div className="relative mt-16 grid gap-14 md:mt-20 md:grid-cols-3 md:gap-8">
      <div className="dash-line absolute left-[16.6%] right-[16.6%] top-[39px] hidden h-[2px] md:block" />
      {STEPS.map((s, i) => (
        <Reveal key={s.n} delay={i * 120} className="relative flex flex-col items-center text-center" data-testid={`step-${s.title.toLowerCase()}`}>
          <span className="flex h-[78px] w-[78px] items-center justify-center rounded-full bg-[#6700ce] font-display text-[42px] font-bold shadow-[0_0_40px_-6px_rgba(122,0,240,0.9)]">
            {s.n}
          </span>
          <h3 className="mt-10 font-display text-[34px] font-bold md:text-[46px]">{s.title}</h3>
          <p className="mt-6 max-w-[320px] font-display text-[18px] leading-[1.45] text-white/85 md:text-[22px]">{s.body}</p>
        </Reveal>
      ))}
    </div>
    <div className="mt-16 flex justify-center">
      <Link to="/onboarding" data-testid="steps-learn-more-button" className="btn-outline rounded-full px-10 py-4 font-display text-[18px] font-semibold">
        Learn more
      </Link>
    </div>
  </section>
);
