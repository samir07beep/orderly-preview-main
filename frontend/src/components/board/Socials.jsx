import { Globe, Send, MessageCircle, ExternalLink } from "lucide-react";
import { ext } from "@/lib/links";

const XIcon = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
);

export const socialsOf = (d) =>
  [
    ["website", d.website_url, Globe, "Website"],
    ["telegram", d.telegram_link, Send, "Telegram"],
    ["discord", d.discord_link, MessageCircle, "Discord"],
    ["x", d.x_link, XIcon, "X"],
    ["dex", d.dex_url, ExternalLink, "Open DEX"],
  ].filter(([, href]) => href);

export const SocialIcons = ({ dex, testid, skip = [] }) => (
  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
    {socialsOf(dex).filter(([k]) => !skip.includes(k)).map(([k, href, Icon, label]) => (
      <a
        key={k}
        href={href}
        {...ext(href)}
        aria-label={label}
        title={label}
        data-testid={`${testid}-${k}`}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/70 transition-colors hover:border-[#9c75ff] hover:text-white"
      >
        <Icon className="h-3.5 w-3.5" />
      </a>
    ))}
  </div>
);
