# Requirements: Orderly Network Clone

## Core Value
A faithful, multi-page clone of https://orderly.network (Orderly branding kept, for practice/non-publishing use) whose network numbers are real and live, pulled from Orderly's public API.

## Personas & Roles
- Visitor (builder or trader browsing the marketing site). No login, no admin. Content is fixed in code/seed.

## Features
| id | feature | persona | phase |
|---|---|---|---|
| F-1 | Global dark header nav (Builders, Traders, Ecosystem, Docs, Campaigns dropdowns) + announcement pills (Demo DEX, Perp Anything) + footer with all link columns, newsletter, "All systems operational", legal links | Visitor | 1 |
| F-2 | Landing hero "LAUNCH YOUR OWN PERP DEX" + Start Building / Start Trading CTAs + scrolling market ticker (XAU, BTC, ETH, SOL, NVDA, TSLA…) | Visitor | 1 |
| F-3 | "Built on Orderly" scrolling logo strip | Visitor | 1 |
| F-4 | Live stats band: Total Trading Volume, TVL, 24h Volume, Open Interest, Live builders, Chains — from Orderly public API | Visitor | 1 |
| F-5 | Landing sections: "From zero to a live DEX in 30 minutes" (Connect/Customize/Earn), "Why Orderly?" (6 cards, live cumulative volume), "On Orderly" (4 product cards), "Agentic Quick Start" (AI Agent/Developer tabs, MCP/Skills/CLI tabs, copy buttons), final CTA | Visitor | 1 |
| F-6 | Newsletter email signup (stored in DB) | Visitor | 1 |
| F-7 | Stats dashboard page: live headline numbers, volume history chart, live markets table (price, 24h change, 24h volume, open interest, funding) with search/sort | Visitor | 1 |
| F-8 | Perp Anything page | Visitor | 2 |
| F-9 | Partners / Ecosystem page | Visitor | 2 |
| F-10 | Blog list + blog post detail (seeded fixed articles) | Visitor | 2 |
| F-12 | Live DEX leaderboard clone of dex.orderly.network/en/board (ranked DEXs by volume / PnL / builder fees per period, DEX detail) at /board; "Live DEXs" links go here | Visitor | 4 |
| F-13 | Explorer clone of explorer.orderly.network (Blockscout; live blocks, transactions, addresses, stats, search) at /explorer; data from explorer.orderly.network/api/v2 | Visitor | 4 |
| F-14 | View-only trading screen clone of dex.orderly.network (live chart, order book, recent trades, market list, order form shown but non-functional) + "Connect Wallet" button that only looks real (MOCKED) | Visitor | 5 |
| F-15 | Vaults + Staking clones with live numbers; deposit/stake buttons just for show (MOCKED) | Visitor | 6 |
| F-16 | Marketplace clone (marketplace.orderly.network) | Visitor | 6 |
| F-17 | Governance: live Snapshot proposals for orderlygov.eth (hub.snapshot.org/graphql), list + detail with results | Visitor | 6 |
| F-18 | Full docs clone (~655 pages from orderly.network/docs) with sidebar, search, internal links | Visitor | 7 |
| F-19 | Orderly One clone at /one (landing, markets, permissionless listing, distributor, boosted distributor form stored locally); sign-in/DEX creation MOCKED | Visitor | 8 |
| F-22 | Everything live: full explorer parity, richer vault data, live accounts count, scheduled refresh of blog/partners/docs | Visitor | 9 |
| F-20 | Missing parts: Brand Kit subpages, trade favourites/category tabs/layout switcher | Visitor | 10 |
| F-21 | Language switching across the site (13 languages like the source) | Visitor | 11 |
| F-11 | Remaining footer pages: Orderly One/Onboarding, Fees, Marketplace, Vaults, Staking, Campaigns, Governance, About, Team, FAQ, Careers, Brand Kit, Terms, Privacy | Visitor | 3 |

## Phases
- Phase 1 → Landing page + global nav/footer + live data + stats dashboard → F-1..F-7. [requirement](phase1/requirement.md) · [journeys](phase1/journeys.md)
- Phase 2 → Perp Anything, Partners, Blog → F-8..F-10
- Phase 3 → All remaining secondary pages → F-11
- Phase 4 → Live DEX leaderboard (/board) + Explorer (/explorer) → F-12, F-13
- Phase 5 → View-only trading screen (/trade, also replaces Demo DEX/Start Trading) → F-14
- Phase 6 → Vaults, Staking, Marketplace, Governance → F-15..F-17
- Phase 7 → Full Docs clone (/docs, ~655 pages) → F-18
- Phase 8 → Orderly One clone (/one: landing, markets, permissionless listing, distributor, boosted distributor; sign-in/creation MOCKED) → F-19
- Phase 9 → Everything live: full explorer parity (all tabs/pages/charts/OP-stack menus), richer vault data + sparklines, live accounts count, scheduled refresh of blog/partners/docs → F-22
- Phase 10 → Missing parts: Brand Kit Motion/Mascot/Iconography pages, trade favourites + category tabs + layout switcher + working header icons → F-20
- Phase 11 → Language switching (the source's 13 languages) across the site → F-21 Data: public https://dex-api.orderly.network/api/leaderboard (sort=volume|pnl|fee, period=today|daily|weekly|30d|90d, limit≤50, offset), /api/leaderboard/broker/{brokerId}, /api/stats

## UI/UX Rules
- Match orderly.network look: near-black background, purple/violet accent gradients, white bold uppercase hero type, rounded dark cards, smooth marquee animations, responsive desktop + mobile (hamburger menu).
- External-only destinations: after Phases 4–7, only social links (X, Telegram, Discord, YouTube, LinkedIn, GitHub), partner/DEX websites and Buy ORDER exchanges leave the site. Every Orderly-owned destination is cloned internally.
- Numbers formatted like the source: $200.34B, $19.41M, 600, 15.

## Integrations
- Orderly public REST API, https://api.orderly.org (no key, 10 req/s/IP). Verified working:
  - GET /v1/public/volume/stats → perp_volume_ltd, perp_volume_last_1_day, ytd, 7d, 30d
  - GET /v1/public/futures → per-market price, 24h volume, open_interest, funding
  - GET /v1/public/balance/stats (TVL), other public endpoints as needed (builder count, chain info)
- Backend proxies + caches (~30–60s) so the browser never hits rate limits.
- No LLM, no payments, no auth.

## Edge Cases
- Orderly API down/slow → show last cached values; if none, show "—" placeholders, page never breaks.
- Newsletter: invalid email rejected; duplicate email handled gracefully.

## Seed Data
- Fixed copy/images/logos mirroring the source site (Phase 1). Blog articles + partner list seeded in Phase 2.
