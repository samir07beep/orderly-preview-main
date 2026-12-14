import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { NAV_GROUPS, URLS, slug, ext } from "@/lib/links";
import { SmartLink } from "@/components/site/SmartLink";

export const MobileMenu = ({ onClose, top }) => {
  const [expanded, setExpanded] = useState("Builders");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div
      data-testid="mobile-menu"
      style={{ top }}
      className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-[#090610] px-5 pb-10 pt-4 lg:hidden"
    >
      {NAV_GROUPS.map((g) => (
        <div key={g.label} className="border-b border-white/10" data-testid={`mobile-nav-group-${slug(g.label)}`}>
          <button
            type="button"
            data-testid={`mobile-nav-${slug(g.label)}`}
            onClick={() => setExpanded(expanded === g.label ? null : g.label)}
            className="flex w-full items-center justify-between py-4 font-display text-[22px] font-semibold"
          >
            {g.label}
            <ChevronDown className={`h-5 w-5 transition-transform ${expanded === g.label ? "rotate-180" : ""}`} />
          </button>
          {expanded === g.label && (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 pb-4">
              {g.items.map((l) => (
                <li key={l.label}>
                  <SmartLink
                    href={l.href}
                    onClick={onClose}
                    data-testid={`mobile-nav-${slug(g.label)}-${slug(l.label)}`}
                    className="block py-2 text-[15px] text-white/75 hover:text-white"
                  >
                    {l.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      <div className="flex flex-col gap-1 pt-2">
        <SmartLink href={URLS.docs} data-testid="mobile-nav-docs" className="py-4 font-display text-[22px] font-semibold">
          Docs
        </SmartLink>
        <SmartLink href="/campaigns" onClick={onClose} data-testid="mobile-nav-campaigns" className="py-2 font-display text-[22px] font-semibold">
          Campaigns
        </SmartLink>
      </div>
      <div className="mt-8 flex flex-col gap-3">
        <a href={URLS.startBuilding} {...ext(URLS.startBuilding)} data-testid="mobile-start-building" className="btn-primary rounded-full py-4 text-center font-display text-[17px] font-semibold">
          Start Building
        </a>
        <SmartLink href={URLS.startTrading} data-testid="mobile-start-trading" className="btn-outline rounded-full py-4 text-center font-display text-[17px] font-semibold">
          Start Trading
        </SmartLink>
      </div>
    </div>
  );
};
