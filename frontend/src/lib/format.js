export const DASH = "—";

const isNum = (v) => typeof v === "number" && Number.isFinite(v);

export const fmtUsd = (v) => {
  if (!isNum(v)) return DASH;
  const a = Math.abs(v);
  if (a >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `$${(v / 1e3).toFixed(2)}K`;
  return `$${v.toFixed(2)}`;
};

export const fmtInt = (v) => (isNum(v) ? Math.round(v).toLocaleString("en-US") : DASH);

export const fmtPrice = (v) => {
  if (!isNum(v)) return DASH;
  const a = Math.abs(v);
  const d = a >= 1000 ? 2 : a >= 1 ? 4 : a >= 0.01 ? 5 : 8;
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: Math.min(d, 2), maximumFractionDigits: d })}`;
};

export const fmtPct = (v, digits = 2) => (isNum(v) ? `${v > 0 ? "+" : ""}${v.toFixed(digits)}%` : DASH);

export const fmtFunding = (v) => (isNum(v) ? `${v > 0 ? "+" : ""}${(v * 100).toFixed(4)}%` : DASH);

export const fmtTokenPrice = (v) => (isNum(v) ? `$${v.toFixed(3)}` : DASH);
