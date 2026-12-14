export const Eyebrow = ({ children, testid }) => (
  <p data-testid={testid} className="inline-flex rounded-full border border-[#9c75ff]/40 bg-[#9c75ff]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#c9b2ff]">{children}</p>
);

export const SectionTitle = ({ title, desc, testid }) => (
  <div className="max-w-[720px]" data-testid={testid}>
    <h2 className="font-display text-[28px] font-bold leading-tight md:text-[40px]">{title}</h2>
    {desc && <p className="mt-3 text-[15px] text-white/60 md:text-[17px]">{desc}</p>}
  </div>
);

export const Card = ({ children, className = "", testid }) => (
  <div data-testid={testid} className={`rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 transition-colors hover:border-white/20 ${className}`}>{children}</div>
);

export const PrimaryBtn = ({ children, onClick, testid, className = "" }) => (
  <button type="button" onClick={onClick} data-testid={testid} className={`rounded-full bg-[#6700ce] px-6 py-3 font-display text-[15px] font-semibold transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#7c1ff0] ${className}`}>{children}</button>
);

export const ghost = "inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-display text-[15px] font-semibold transition-colors hover:border-white";
