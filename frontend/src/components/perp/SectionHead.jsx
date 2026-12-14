import { Reveal } from "@/components/site/Reveal";

export const SectionHead = ({ n, label, title, children }) => (
  <Reveal>
    <div className="flex items-center gap-4 font-mono text-[12px] uppercase tracking-[0.2em]">
      <span className="text-[#9c75ff]">[{n}]</span>
      <span className="h-px w-10 bg-white/25" />
      <span className="text-white/60">{label}</span>
    </div>
    <h2 className="mt-5 max-w-[900px] font-display text-[36px] font-bold leading-[1.05] tracking-[-0.02em] md:text-[64px]">{title}</h2>
    {children}
  </Reveal>
);

export const PerpSection = ({ testid, children, border = true }) => (
  <section data-testid={testid} className={border ? "border-t border-white/[0.12]" : ""}>
    <div className="mx-auto max-w-[1200px] px-5 py-[72px] md:px-12 md:py-[128px]">{children}</div>
  </section>
);
