import { useEffect, useRef, useState } from "react";
import { PerpSection, SectionHead } from "@/components/perp/SectionHead";

const CARDS = [
  { tag: "RECURRING", big: 50, pre: "", suf: "%", title: "Base taker fee share", bold: "50% of your market's Orderly base taker fees by default", body: ". Maker fees, liquidation fees and funding are not included in this share.", bg: "#6700CE" },
  { tag: "YOURS ALONE", big: 100, pre: "", suf: "%", title: "Liquidation revenue", body: "When leveraged traders in your market get liquidated, the entire liquidation revenue goes to you - not split, not shared. Volatile long-tail markets liquidate often.", bg: "#3F0086" },
  { tag: "REFUNDABLE", big: 25, pre: "$", suf: "K", title: "Deposit to start", body: "Post the deposit, configure your market, and meet the launch requirements. Builders can have up to 5 markets by default; Orderly can adjust this limit.", bg: "#6700CE" },
];

const CountUp = ({ to }) => {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / 1200);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return <span ref={ref}>{v}</span>;
};

export const TheDeal = () => (
  <PerpSection testid="perp-deal-section">
    <SectionHead n="01" label="The deal" title={<>Two revenue streams. One&nbsp;refundable deposit.</>} />
    <div className="mt-9 grid gap-5 md:mt-16 md:grid-cols-3">
      {CARDS.map((c, i) => (
        <div
          key={c.title}
          data-testid={`perp-deal-card-${i}`}
          className="card-lift flex flex-col rounded-[28px] p-7 md:min-h-[380px] md:px-8 md:py-9"
          style={{ background: c.bg }}
        >
          <span className="w-fit rounded-full bg-black px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em]">{c.tag}</span>
          <span className="mt-auto pt-10 font-display text-[64px] font-bold leading-none tracking-[-0.03em] md:text-[88px]">
            {c.pre}
            <CountUp to={c.big} />
            {c.suf}
          </span>
          <h3 className="mt-5 font-display text-[20px] font-semibold md:text-[22px]">{c.title}</h3>
          <p className="mt-3 text-[14px] leading-[1.6] text-white/60">
            {c.bold && <strong className="font-bold text-white">{c.bold}</strong>}
            {c.body}
          </p>
        </div>
      ))}
    </div>
  </PerpSection>
);
