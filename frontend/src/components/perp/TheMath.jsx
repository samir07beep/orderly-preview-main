import { useMemo, useState } from "react";
import { PerpSection, SectionHead } from "@/components/perp/SectionHead";

const VOL = { calm: 0.002, active: 0.006, degen: 0.015 };
const money = (v) => `$${Math.round(v).toLocaleString("en-US")}`;
const MIN = 10000;
const MAX = 5000000;

const Disclaimer = () => (
  <p className="mt-6 text-[13px] leading-[1.7] text-white/40">
    Illustrative estimate only. Assumes all volume is charged at the 3 bps Orderly base taker fee, with 50% of Orderly base fees shared to the Builder. Liquidation revenue is estimated using the IF-side portion of liquidation fees. Actual revenue may vary by market type, maker/taker mix, fee settings, tier, and market conditions.
  </p>
);

export const TheMath = () => {
  const [volume, setVolume] = useState(500000);
  const [mode, setMode] = useState("active");
  const r = useMemo(() => {
    const fee = 30 * volume * 0.00015;
    const liq = 30 * volume * VOL[mode] * 0.006;
    const total = fee + liq;
    return { fee, liq, total, payback: Math.ceil(25000 / (total / 30)) };
  }, [volume, mode]);
  const pct = ((volume - MIN) / (MAX - MIN)) * 100;

  return (
    <PerpSection testid="perp-math-section">
      <SectionHead n="03" label="The math" title={<>See what your market<br />can earn.</>} />
      <div className="mt-10 grid gap-10 rounded-[28px] bg-[#130e1d] p-6 md:mt-16 md:grid-cols-2 md:gap-16 md:p-14">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/40">Average daily trading volume</p>
          <p data-testid="calc-volume" className="mt-3 font-display text-[40px] font-bold tabular-nums md:text-[56px]">{money(volume)}</p>
          <input
            type="range"
            min={MIN}
            max={MAX}
            step={10000}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            data-testid="calc-volume-slider"
            aria-label="Average daily trading volume"
            className="calc-range mt-6 w-full"
            style={{ background: `linear-gradient(to right, #9c75ff 0%, #9c75ff ${pct}%, rgba(255,255,255,0.15) ${pct}%, rgba(255,255,255,0.15) 100%)` }}
          />
          <p className="mb-3.5 mt-10 font-mono text-[11px] uppercase tracking-[0.1em] text-white/40">Market volatility · share of daily volume liquidated</p>
          <div className="flex rounded-full border border-white/[0.08] bg-[#090610] p-1">
            {Object.keys(VOL).map((k) => (
              <button
                key={k}
                type="button"
                data-testid={`calc-mode-${k}`}
                onClick={() => setMode(k)}
                className={`flex-1 rounded-full px-2 py-2.5 font-mono text-[11px] uppercase tracking-[0.03em] transition-colors duration-150 sm:text-[12px] ${mode === k ? "bg-[#6700ce] text-white" : "text-white/45 hover:text-white"}`}
              >
                {k} · {(VOL[k] * 100).toFixed(1)}%
              </button>
            ))}
          </div>
          <div className="hidden md:block"><Disclaimer /></div>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9c75ff]">Your estimated monthly revenue</p>
          <p data-testid="calc-total" className="mb-2 mt-3 font-display text-[40px] font-bold tabular-nums md:text-[56px]">{money(r.total)}</p>
          <p className="font-mono text-[14px] text-white/40">≈ {money(r.total * 12)} / year</p>
          <div className="mt-9">
            {[
              { label: "Fee share - 50% of 3bps", value: money(r.fee), suf: "/mo", id: "fee" },
              { label: "Liquidation revenue", value: money(r.liq), suf: "/mo", id: "liq" },
              { label: "Revenue equal to deposit size", value: `~${r.payback} days`, accent: true, id: "payback" },
            ].map((row) => (
              <div key={row.id} className="flex items-baseline justify-between gap-4 border-t border-white/[0.08] py-[18px] last:border-b">
                <span className="text-[15px] text-white/60">{row.label}</span>
                <span data-testid={`calc-${row.id}`} className={`whitespace-nowrap font-mono text-[18px] ${row.accent ? "text-[#9c75ff]" : "text-white"}`}>
                  {row.value}
                  {row.suf && <span className="ml-1 text-[13px] text-white/35">{row.suf}</span>}
                </span>
              </div>
            ))}
          </div>
          <div className="md:hidden"><Disclaimer /></div>
        </div>
      </div>
    </PerpSection>
  );
};
