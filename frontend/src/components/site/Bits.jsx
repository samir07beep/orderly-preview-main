export const Box = ({ children, className = "", testid }) => (
  <div data-testid={testid} className={`rounded-2xl border border-white/10 bg-[#130e1d] ${className}`}>{children}</div>
);

export const StatTile = ({ label, value, sub, testid, tone }) => (
  <div data-testid={testid}>
    <p className="text-[12px] text-white/50">{label}</p>
    <p className={`mt-1 font-display text-[24px] font-bold md:text-[28px] ${tone || ""}`}>{value}</p>
    {sub && <p className="text-[12px] text-white/45">{sub}</p>}
  </div>
);

export const ErrorNote = ({ testid = "data-error" }) => (
  <Box className="px-6 py-12 text-center text-white/60" testid={testid}>Data unavailable, please try again</Box>
);

export const Loading = ({ h = 160 }) => <div className="animate-pulse rounded-2xl bg-white/[0.05]" style={{ height: h }} data-testid="loading-block" />;

export const Pills = ({ options, value, onChange, testid }) => (
  <div className="no-scrollbar flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-[#130e1d] p-1" role="tablist" data-testid={testid}>
    {options.map(([k, l]) => (
      <button key={k} type="button" role="tab" aria-selected={value === k} onClick={() => onChange(k)} data-testid={`${testid}-${k}`} className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] ${value === k ? "bg-[#6700ce] text-white" : "text-white/60 hover:text-white"}`}>{l}</button>
    ))}
  </div>
);

export const MockButton = ({ children, onClick, testid, variant = "primary", className = "" }) => (
  <button type="button" onClick={onClick} data-testid={testid} className={`rounded-full px-5 py-2.5 font-display text-[14px] font-semibold transition-transform hover:-translate-y-0.5 ${variant === "primary" ? "btn-primary" : "border border-white/40 hover:border-white"} ${className}`}>{children}</button>
);

export const Prose = ({ html, testid }) => (
  <div data-testid={testid} className="article-body min-w-0 max-w-none break-words text-[15px] leading-[1.7] text-white/75 [&_code]:break-all [&_img]:max-w-full [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-black/40 [&_pre]:p-3 [&_pre_code]:break-normal [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
);
