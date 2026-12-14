import { ArrowRight, Github, Linkedin, MessageCircle, Send, Twitter, Youtube } from "lucide-react";
import { NAV_GROUPS, SOCIALS, URLS, slug, ext } from "@/lib/links";
import { SmartLink } from "@/components/site/SmartLink";
import { BuyOrderDialog } from "@/components/site/BuyOrderDialog";
import { useStats } from "@/hooks/useStats";
import { fmtTokenPrice } from "@/lib/format";

const ICONS = { Discord: MessageCircle, Telegram: Send, X: Twitter, YouTube: Youtube, LinkedIn: Linkedin, GitHub: Github };

const FOOTER_COLS = NAV_GROUPS.map((g) =>
  g.label === "Builders" ? { ...g, items: g.items.map((i) => (i.label === "AI & agents" ? { ...i, label: "AI & Agents" } : i)) } : g
);

export const Footer = () => {
  const { data } = useStats();
  return (
    <footer data-testid="site-footer" className="container-o pb-8">
      <div className="grain relative overflow-hidden rounded-[32px] bg-[#6700ce] px-6 py-10 md:px-[60px] md:py-14">
        <div className="relative z-10 grid gap-12 lg:grid-cols-[1fr_auto]">
          <div className="flex flex-col justify-between gap-10">
            <div className="flex w-fit items-center gap-4 rounded-full bg-white/10 p-2 pr-3">
              <img src="/images/depth-hero/orderly-icon-white.svg" alt="" className="h-11 w-11" />
              <span data-testid="footer-order-price" className="font-display text-[24px] font-semibold">
                {fmtTokenPrice(data?.order_price)}
              </span>
              <BuyOrderDialog>
                <button
                  type="button"
                  data-testid="footer-buy-order-button"
                  className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 font-display text-[14px] font-semibold text-black transition-transform hover:-translate-y-0.5"
                >
                  Buy ORDER <ArrowRight className="h-4 w-4" />
                </button>
              </BuyOrderDialog>
            </div>
            <div
              data-testid="footer-status"
              className="hidden w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-display text-[14px] font-semibold lg:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#44ded3] shadow-[0_0_8px_#44ded3]" />
              All systems operational.
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-4 lg:gap-x-[70px]">
            {FOOTER_COLS.map((col) => (
              <div key={col.label} data-testid={`footer-col-${slug(col.label)}`}>
                <p className="mb-5 font-display text-[15px] font-bold">{col.label}</p>
                <ul className="space-y-3.5">
                  {col.items.map((l) => (
                    <li key={l.label}>
                      <SmartLink
                        href={l.href}
                        data-testid={`footer-link-${slug(col.label)}-${slug(l.label)}`}
                        className="text-[14px] tracking-wide text-white/65 transition-colors hover:text-white"
                      >
                        {l.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-12 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-display text-[14px] font-semibold lg:hidden">
            <span className="h-1.5 w-1.5 rounded-full bg-[#44ded3]" />
            All systems operational.
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/70">
            <span data-testid="footer-copyright">© 2026 Orderly Network</span>
            <a href={URLS.terms} {...ext(URLS.terms)} data-testid="footer-terms-link" className="hover:text-white">
              Terms of Service
            </a>
            <a href={URLS.privacy} {...ext(URLS.privacy)} data-testid="footer-privacy-link" className="hover:text-white">
              Privacy Policy
            </a>
          </div>
          <div className="flex items-center gap-4">
            {SOCIALS.map((s) => {
              const Icon = ICONS[s.label];
              return (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  data-testid={`footer-social-${slug(s.label)}`}
                  className="text-white/90 transition-transform hover:-translate-y-0.5 hover:text-white"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};
