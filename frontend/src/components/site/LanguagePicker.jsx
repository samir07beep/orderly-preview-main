import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Globe } from "lucide-react";
import { LANGS, setLanguage } from "@/lib/i18n";

export const LanguagePicker = ({ testid = "lang", light = false, className = "" }) => {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => e.key === "Escape" && setOpen(false);
    const m = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("keydown", k);
    document.addEventListener("mousedown", m);
    return () => { document.removeEventListener("keydown", k); document.removeEventListener("mousedown", m); };
  }, [open]);
  return (
    <div className={`relative ${className}`} ref={ref}>
      <button type="button" aria-label="Language" aria-expanded={open} onClick={() => setOpen((v) => !v)} data-testid={`${testid}-button`} className={`rounded p-1.5 transition-colors ${light ? "text-[#5a6577] hover:bg-black/5" : "text-white/70 hover:bg-white/[0.06] hover:text-white"}`}><Globe className="h-4 w-4" /></button>
      {open && (
        <div data-testid={`${testid}-picker`} data-i18n-skip className="fixed right-2 top-12 z-[60] w-[220px] max-w-[calc(100vw-16px)] rounded-lg border border-white/10 bg-[#1a1724] p-2 text-white shadow-2xl sm:absolute sm:right-0 sm:top-full sm:mt-2">
          <div className="max-h-[340px] overflow-y-auto">
            {LANGS.map(([c, name]) => (
              <button key={c} type="button" lang={c} aria-pressed={i18n.language === c} onClick={() => { setLanguage(c); setOpen(false); }} data-testid={`${testid}-option-${c}`} className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[13px] hover:bg-white/[0.06]">
                {name}{i18n.language === c && <Check className="h-3.5 w-3.5 text-[#9c75ff]" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
