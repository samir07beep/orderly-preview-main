import { useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

export const FaqList = ({ items, testid = "faq" }) => {
  const [open, setOpen] = useState(null);
  return (
    <div className="border-t border-white/10" data-testid={`${testid}-list`}>
      {items.map((f, i) => {
        const on = open === i;
        return (
          <div key={f.q} className="border-b border-white/10">
            <button
              type="button"
              data-testid={`${testid}-question-${i}`}
              aria-expanded={on}
              onClick={() => setOpen(on ? null : i)}
              className="flex w-full items-center gap-4 py-6 text-left"
            >
              <span className="flex-1 font-display text-[18px] font-semibold md:text-[21px]">{f.q}</span>
              <Plus className={`h-5 w-5 shrink-0 text-[#9c75ff] transition-transform duration-300 ${on ? "rotate-45" : ""}`} />
            </button>
            <div className={`grid transition-[grid-template-rows] duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <div data-testid={`${testid}-answer-${i}`} hidden={!on} className="pb-6 pr-8 text-[15px] leading-[1.75] text-white/65">
                  {f.a}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const TextLink = ({ href, children }) => {
  const ext = /^https?:|^mailto:/.test(href);
  if (href.startsWith("/")) return <Link to={href} className="text-[#9c75ff] underline underline-offset-4 hover:text-white">{children}</Link>;
  return (
    <a
      href={href}
      {...(ext && !href.startsWith("mailto:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="text-[#9c75ff] underline underline-offset-4 hover:text-white"
    >
      {children}
    </a>
  );
};
