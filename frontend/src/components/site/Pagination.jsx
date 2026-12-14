const range = (total, page) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, 2, 3, total, page - 1, page, page + 1].filter((n) => n >= 1 && n <= total));
  const nums = [...set].sort((a, b) => a - b);
  const out = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push(`gap-${n}`);
    out.push(n);
  });
  return out;
};

export const Pagination = ({ page, pages, onChange, testid = "pagination" }) => {
  if (pages <= 1) return null;
  return (
    <nav data-testid={testid} aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {range(pages, page).map((n) =>
        typeof n === "string" ? (
          <span key={n} className="px-1 text-white/40">...</span>
        ) : (
          <button
            key={n}
            type="button"
            data-testid={`${testid}-page-${n}`}
            aria-current={n === page ? "page" : undefined}
            onClick={() => onChange(n)}
            className={`h-10 min-w-[40px] rounded-full px-3 font-mono text-[14px] transition-colors duration-200 ${
              n === page ? "bg-[#6700ce] text-white" : "bg-[#221e30] text-white/70 hover:bg-[#2d2740] hover:text-white"
            }`}
          >
            {n}
          </button>
        )
      )}
    </nav>
  );
};
