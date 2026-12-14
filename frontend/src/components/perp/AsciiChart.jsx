import { useEffect, useRef } from "react";

const CHARS = "·:-=+*#%@";
const COLORS = ["#2a1250", "#54109f", "#7a2ff0", "#9c75ff", "#c7b0ff", "#f0eef8"];
const BARS = [0.42, 0.62, 0.5, 0.78, 0.58, 0.9, 0.7, 0.55, 0.82, 0.66];

export const AsciiChart = ({ className = "" }) => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const cell = 12;
    let raf;
    let last = 0;
    let t = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = r.width * devicePixelRatio;
      canvas.height = r.height * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 110) return;
      last = now;
      t += 0.08;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.font = "500 11px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const cols = Math.floor(w / cell);
      const rows = Math.floor(h / cell);
      const barW = cols / BARS.length;
      for (let c = 0; c < cols; c++) {
        const bi = Math.min(BARS.length - 1, Math.floor(c / barW));
        const local = (c % barW) / barW;
        const height = BARS[bi] * (0.88 + 0.12 * Math.sin(t + bi * 1.3));
        const top = Math.floor(rows * (1 - height));
        const wick = local > 0.4 && local < 0.6;
        const body = local > 0.15 && local < 0.85;
        for (let r = 0; r < rows; r++) {
          const inBar = body && r >= top + 3 && r < rows - 2;
          const inWick = wick && r >= top && r < rows - 1;
          let v = Math.random() < 0.035 ? 0.05 : 0;
          if (inBar) v = 0.35 + 0.6 * (1 - Math.abs(local - 0.5) * 2) * (0.7 + 0.3 * Math.random());
          else if (inWick) v = 0.45 + 0.3 * Math.random();
          if (v <= 0) continue;
          const ch = CHARS[Math.min(CHARS.length - 1, Math.floor(v * CHARS.length))];
          ctx.fillStyle = COLORS[Math.min(COLORS.length - 1, Math.floor(v * COLORS.length))];
          ctx.fillText(ch, c * cell + cell / 2, r * cell + cell / 2);
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" data-testid="perp-ascii-art" className={className} />;
};
