export const DOCS = "/docs";
export const ext = (h) => (/^https?:|^mailto:/.test(h || "") ? { target: "_blank", rel: "noopener noreferrer" } : {});

export const URLS = {
  docs: `${DOCS}/introduction/getting-started/what-is-orderly`,
  demoDex: "/trade",
  startBuilding: "/one",
  startTrading: "/trade",
  orderlyOne: "/one",
  liveBoard: "/board",
  sdkApi: `${DOCS}/build-on-omnichain/introduction`,
  vaults: "/vaults",
  agentsOverview: `${DOCS}/ai-agents/overview`,
  tradingMcp: `${DOCS}/ai-agents/trading-mcp`,
  skillMd: "https://orderly.network/skill.md",
  skillsRef: `${DOCS}/ai-agents/skills`,
  cliRef: `${DOCS}/ai-agents/agent-cli`,
  github: "https://github.com/OrderlyNetwork",
  accounts: "/dashboard",
  talk: "https://t.me/Orderly_Discussions",
  terms: `${DOCS}/introduction/terms-of-service`,
  privacy: `${DOCS}/introduction/privacy-policy`,
};

export const NAV_GROUPS = [
  {
    label: "Builders",
    items: [
      { label: "Orderly One", href: "/one" },
      { label: "Onboarding", href: "/onboarding" },
      { label: "Perp Anything", href: "/perp-anything" },
      { label: "Marketplace", href: "/marketplace" },
      { label: "Fees", href: `${DOCS}/introduction/trade-on-orderly/trading-basics/trading-fees` },
      { label: "Orderly SDKs", href: `${DOCS}/sdks/overview` },
      { label: "Demo DEX", href: "/trade" },
      { label: "AI & agents", href: `${DOCS}/ai-agents/overview` },
      { label: "Docs", href: `${DOCS}/introduction/getting-started/what-is-orderly` },
    ],
  },
  {
    label: "Traders",
    items: [
      { label: "Live DEXs", href: "/board" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Explorer", href: "/explorer" },
      { label: "Vaults", href: "/vaults" },
      { label: "Staking", href: "/staking" },
      { label: "API", href: `${DOCS}/build-on-omnichain/introduction` },
      { label: "Campaigns", href: "/campaigns" },
    ],
  },
  {
    label: "Ecosystem",
    items: [
      { label: "Partners", href: "/partners" },
      { label: "Governance", href: "/governance" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    label: "About",
    items: [
      { label: "Team", href: "/team" },
      { label: "FAQ", href: "/faq" },
      { label: "Careers", href: "/careers" },
      { label: "Brand Kit", href: "/brand" },
    ],
  },
];

export const HEADER_NAV = [
  { label: "Builders", groups: [NAV_GROUPS[0]] },
  { label: "Traders", groups: [NAV_GROUPS[1]] },
  { label: "Ecosystem", groups: [NAV_GROUPS[2], NAV_GROUPS[3]] },
  { label: "Docs", href: URLS.docs },
  { label: "Campaigns", href: "/campaigns" },
];

export const SOCIALS = [
  { label: "Discord", href: "https://discord.com/invite/OrderlyNetwork" },
  { label: "Telegram", href: "https://t.me/Orderly_Discussions" },
  { label: "X", href: "https://x.com/OrderlyNetwork" },
  { label: "YouTube", href: "https://www.youtube.com/@Orderly.Network" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/orderly-network" },
  { label: "GitHub", href: "https://github.com/OrderlyNetwork" },
];

export const EXCHANGES = [
  { name: "Uniswap", chain: "Ethereum", badge: "/images/svg/EthBadge.svg", href: "https://app.uniswap.org/swap?outputCurrency=ORDER" },
  { name: "PancakeSwap", chain: "Ethereum", logo: "/images/svg/PancakeLogo.svg", badge: "/images/svg/EthBadge.svg", href: "https://pancakeswap.finance/swap?outputCurrency=ORDER" },
  { name: "Camelot", chain: "Arbitrum", logo: "/images/svg/CamelotLogo.svg", badge: "/images/svg/ArbBadge.svg", href: "https://app.camelot.exchange/" },
  { name: "Raydium", chain: "Solana", logo: "/images/logos/raydium.png", badge: "/images/svg/SolBadge.svg", href: "https://raydium.io/swap/" },
  { name: "WOOFi", chain: "Multi-chain", logo: "/images/svg/WOOFiLogo.svg", href: "https://fi.woo.org/" },
];

export const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const isExternal = (href) => /^https?:\/\//.test(href);
