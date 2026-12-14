import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";

export const Carousel = ({ title, testid, children }) => {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const go = (dir) => ref.current?.scrollBy({ left: dir * Math.min(ref.current.clientWidth * 0.8, 860), behavior: "smooth" });

  const btn = (dir, disabled, Icon) => (
    <button
      type="button"
      onClick={() => go(dir)}
      disabled={disabled}
      aria-label={dir < 0 ? "Previous" : "Next"}
      data-testid={`${testid}-${dir < 0 ? "prev" : "next"}-button`}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3f0086] text-white transition-[background-color,opacity,transform] duration-200 hover:scale-105 hover:bg-[#6700ce] disabled:cursor-default disabled:bg-white/5 disabled:text-white/20 disabled:hover:scale-100"
    >
      <Icon className="h-5 w-5" />
    </button>
  );

  return (
    <section data-testid={testid} className="py-14 md:py-20">
      <div className="container-o flex items-end justify-between gap-6">
        <Reveal as="h2" className="font-display text-[40px] font-bold tracking-[-0.02em] md:text-[64px]">
          {title}
        </Reveal>
        <div className="mb-3 flex gap-3">
          {btn(-1, edge.start, ArrowLeft)}
          {btn(1, edge.end, ArrowRight)}
        </div>
      </div>
      <div className="container-o mt-10">
        <div ref={ref} onScroll={update} className="no-scrollbar -mx-2 flex snap-x snap-mandatory gap-6 overflow-x-auto px-2 py-3">
          {children}
        </div>
      </div>
    </section>
  );
};
