import { useState } from "react";

const fallbackCopy = (text) => {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand("copy");
  ta.remove();
  return ok;
};

export const useCopy = () => {
  const [copied, setCopied] = useState(false);
  const copy = async (text) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      try {
        ok = fallbackCopy(text);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };
  return { copied, copy };
};

export const CopyButton = ({ text, testid, className = "" }) => {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      data-testid={testid}
      onClick={() => copy(text)}
      className={`shrink-0 bg-black px-5 font-display text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#6700ce] ${className}`}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
};
