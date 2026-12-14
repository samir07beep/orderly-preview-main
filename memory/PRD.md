# PRD — Orderly Network Clone

## Original problem statement
Faithful clone of https://orderly.network (Orderly branding kept), PHASE 1 only (F-1..F-7): global header/footer, landing page sections, live stats from Orderly public API (backend proxy + cache + last-good fallback), newsletter (Mongo), /dashboard with headline stats, volume chart and searchable/sortable markets table, /api/openapi.json. Phase 2/3 routes show a styled "Coming soon" page. Specs: /app/memory/product/overview.md, phase1/requirement.md, phase1/journeys.md.

## Architecture
- Backend FastAPI (`/app/backend/server.py`): httpx proxy to `ORDERLY_API_BASE` (env), per-key asyncio lock, in-memory TTL cache (45s; history 600s), last-good persisted in Mongo `upstream_cache`, 15s backoff on upstream failure. Mongo `newsletter_subscribers` (unique email).
- Endpoints: GET /api/stats, /api/markets, /api/volume/history?days=N, POST /api/newsletter, GET /api/health/upstream, /api/openapi.json, /api/docs.
- Frontend React + Tailwind: Layout (AnnouncementBar, Header w/ dropdowns + mobile menu, Newsletter, Footer w/ Buy ORDER modal), Home sections, Dashboard (recharts), ComingSoon catch-all.

## Data sources per stat
- Total Trading Volume / YTD / 30d / 7d: /v1/public/volume/stats (perp_volume_ltd, ytd, last_30_days, last_7_days)
- TVL: /v1/public/balance/stats total_holding
- 24h Volume: sum of 24h_amount over /v1/public/futures (matches orderly.network homepage)
- Open Interest: sum(open_interest × mark_price) over /v1/public/futures
- Live builders: count of /v1/public/broker/name rows; Chains: count of /v1/public/chain_info rows
- ORDER price (footer): PERP_ORDER_USDC mark_price
- Volume chart: /md/volume/daily_stats (network-wide daily volume; sums to ≈ lifetime volume)

## Implemented (2026-12-10)
- All F-1..F-7, JRN-1..JRN-16 verified by testing agent (iteration_1: backend 15/15, all journeys pass); mobile menu overlap/transparency bug fixed after.

## Backlog
- P1: Phase 3 — secondary pages (F-11)
- P2: chatbot "Questions? Let's talk" widget; hero video assets; featured blog autoplay
- Tech: migrate on_event → lifespan

## Phase 2 (2026-12-10) — done
- /perp-anything: hero (live total volume + active markets), live ticker (24 source symbols from /api/markets), The deal, Opportunity accordion + asset marquee, revenue calculator (source formula), Process, FAQ accordion, CTA.
- /partners: 56 partners seeded (30 Builder / 15 Ecosystem / 11 Product) from source JS bundle + live chain_info; tabs w/ counts, 12/page, URL state, initials fallback.
- /blog + /blog/:slug: all 172 source articles seeded (full HTML body from RSC payload), 3 pinned featured, 7 tabs, search, 6/page, latest posts, "Article not found".
- Seed: backend/seed/*.json + seed_content.py, idempotent upsert at startup.
- APIs: /api/partners, /api/blog/categories, /api/blog/featured, /api/blog/articles, /api/blog/articles/{slug}.
- Testing: iteration_2 — 31/31 backend, JRN-17..30 pass; minor follow-ups fixed.

## Phase 3 (2026-12-10) — done (final phase)
- Pages: /onboarding, /campaigns, /team, /faq (10/10 source Qs), /careers, /brand.
- Campaigns: LIVE proxy of orderly.network `/api/public/v1/blogposts?category=CAMPAIGN` (cursor-paged, cached via shared cache + Mongo last-good) → `/api/campaigns`, `/api/campaigns/{slug}` (slug must be in list; html sanitized with nh3). Fallback: seed/campaigns.json. Empty tab: "No campaigns yet".
- Careers: LIVE — jobs parsed from orderly.network/careers Next.js flight payload → `/api/careers/jobs`. Fallback: seed/jobs.json. Empty: "No open roles right now".
- Brand: Orderly-only assets from oss.orderly.network/static/brand-guidelines/assets, hosted same-origin in /frontend/public/brand-assets (WOO template leftovers excluded; __MACOSX stripped).
- All header/footer links → built page or external URL (target=_blank). Catch-all = "Page not found".
- Tests: 58/58 backend pytest; testing agent iteration_3 all JRN-31..38 pass.

## Backlog
- P2: Brand page is a condensed recreation of the source's separate brand-guidelines app (motion/mascot/iconography pages not cloned).
- P2: Careers job parsing depends on source RSC payload shape (seed fallback covers breakage).

## Phase 4 (2026-12-10) — done
- /board (+ /board/:brokerId): clone of dex.orderly.network/en/board. LIVE from dex-api.orderly.network (/api/leaderboard, /api/leaderboard/broker/{id}, /api/stats) via `/api/board/leaderboard|stats|dex/{id}`, 60s cache + Mongo last-good. Base64 logos/banners decoded server-side → `/api/board/image/{id}/{logo|banner}` (memory + Mongo `board_images`). Stealth (anonymous) rows supported. Error: "Leaderboard unavailable, please try again".
- /explorer (home, blocks, block/:id, txs, tx/:hash, address/:hash, tokens, token/:hash, search, not-found): Blockscout-style light layout. LIVE via whitelisted proxy `/api/explorer/{path}` → explorer.orderly.network/api/v2 (4–60s TTL; detail/search not persisted). Error: "Explorer data unavailable, please try again"; "No results found"; "Not found".
- All Live DEXs / Explorer / Start Trading / Built-on-Orderly / FAQ board links → internal pages.
- Tests: 96/96 backend pytest; testing agent iteration_4 (all bugs fixed after).

## Next (phases 5–7)
- P0 Phase 5: view-only /trade (MOCKED wallet). P1 Phase 6: Vaults, Staking, Marketplace, Governance. P2 Phase 7: Docs clone.

## Phase 5 (2026-12-11) — done
- /trade/:symbol (default PERP_BTC_USDC; /trade and unknown symbols redirect): view-only clone of the Orderly DEX trading screen in its own full-screen layout. Market header (last, 24h%, mark, index, 24h vol, est. funding + countdown, OI), lightweight-charts candles (1m–1W) with live kline updates, order book (snapshot + incremental @orderbookupdate, resync on gap/reconnect, grouping), last trades, markets selector + 2xl side panel, positions tabs.
- REST via `/api/trade/market/{s}|info/{s}|candles|trades|funding` (api.orderly.org; kline calls serialized + 429 retry with /v1/tv/history fallback + last-good). WS direct from browser (REACT_APP_ORDERLY_WS_URL, Orderly SDK public stream id), auto-reconnect with backoff, ping/pong.
- MOCKED: order submit + wallet connect → "Demo mode: wallet connection is not available in this preview"; nothing connects.
- Start Trading / Demo DEX / Try it / board "Trade on …" → /trade.
- Tests: 118/118 backend; testing agent iteration_5 (all fixed after).

## Phase 6 (2026-12-11) — done
- /vaults + /vaults/:id (api-sv.orderly.org strategy_vault info/overall_info/performance_chart; TVL/PnL chart 24h/7d/30d/All), /staking (api.orderly.org /v1/staking/overview + valor & valor2 pool_info; rewards vs staked chart), /marketplace + /marketplace/:id (Orderly One Builder Marketplace — real source dex-api.orderly.network/api/marketplace/plugins, seed fallback backend/seed/marketplace_plugins.json; README rendered), /governance + /governance/:id (Snapshot GraphQL space orderlygov.eth; markdown body, results bars, voters, state filter).
- Backend phase6.py: `/api/vaults*`, `/api/staking`, `/api/marketplace/plugins*`, `/api/governance/proposals*` cached with last-good; markdown rendered server-side (python-markdown + nh3); IPFS images via snapshot.4everland.link.
- MOCKED: Deposit/Withdraw/Create vault/Stake/Unstake/Claim/Add to my DEX/Vote → shared demo wallet dialog.
- All Vaults/Staking/Marketplace/Governance links internal. Tests: 140/140 backend; iteration_6 (mobile overflow fixed after).


## Phase 7 — Docs clone (Dec 2026) — DONE
- /docs/* mirrors the orderly.network/docs paths. 655 of 655 sitemap pages are served (/api/docs/stats coverage 100%)
- scrape_docs.py: polite, retrying, idempotent scrape of <url>.md into Mongo docs_pages, plus the source navigation (8 tabs, groups, order) in docs_meta. `--build-only` re-renders from the stored markdown; `--missing` refetches only missing pages
- docs_render.py: markdown-it + pygments. Converts the card/accordion/tab markers (nested markers too), Note and GitHub [!NOTE] callouts, the OpenAPI endpoint panel (params, response fields, example), tables, images and copyable code. Internal links are rewritten to /docs
- APIs: /api/docs/nav, /api/docs/page, /api/docs/search (server-side), /api/docs/stats
- UI: top tabs, sidebar, mobile drawer, TOC, prev/next, Ctrl+K search, 404 page. Every Docs/Terms/Privacy link on the site is internal
- Deviations: source content links to /docs/llms.txt, /docs/llms-full.txt and /docs/sdks/hooks/orders are not sitemap pages, so they open the docs 404 page. The docs text is Orderly's content, shown with an attribution line on each page
- Tests: 153 backend pytest passing, plus testing agent iterations 7 and 8

## Backlog
- P2: docs page feedback widget, versioned release-notes filter, re-scrape scheduler


## Phase 8 — Orderly One clone (Dec 2026) — DONE
- /one shell (logo, nav: DEX leaderboard -> /board, Perpetual markets, Perp Anything, Distributor program, Boosted distributor, Sign in) with landing, /one/markets, /one/permissionless-listing, /one/distributor, /one/distributor/boosted
- Backend phase8.py: /api/one/markets (live /v1/public/futures; Community Listed = non-empty broker_id, builder names from /v1/public/broker/name), /api/one/distributors (live data-api distributors stats), /api/one/boosted-applications (+/options): stored only in Mongo boosted_applications, with a unique lowercase email
- linkmap.py rewrites every app-domain link (dex/testnet-dex/dashboard/app/explorer/marketplace.orderly.network, orderly.network/docs) to internal routes: docs, blog, partners, board, campaigns, marketplace/governance markdown
- MOCKED: one global DemoWalletProvider dialog for Sign in, Start building, Get started, Create DEX, Launch market, Testnet, Marketplace My listings/Submit
- Deviations: /one body copy is our own wording (headlines, labels, numbers, form fields follow the source); DEXs hosted on dex.orderly.network/<slug> link to our /trade
- Tests: iteration 9 + test_phase8_one_api.py 16/16; regression 151 passed (test_staking depends on upstream having >=7 history days)


## Phase 9 — Everything live (Dec 2026) — DONE
- Explorer parity:
  - tx tabs: Token transfers, Internal txns, Logs, State changes, Raw trace
  - address tabs: Transactions, Token transfers, Tokens, Internal txns, Coin balance history, Balance chart, Logs, Contract (source/ABI), plus counters
  - new pages: Internal transactions, Verified contracts (counters), Top accounts, Deposits, Withdrawals, Txn batches, Output roots, Charts & stats (stats-service: 16 counters, 6 sections, 21 charts, D/W/M/Y)
  - list pages auto-refresh (10s); grouped menu; extended allowlist in phase4 (cursor keys may contain digits)
- Vaults: list 7D PnL sparklines (retry on error); detail adds recovery APY, valid HPR, total shares, withdrawal gate, trades visibility, chains, vault/manager address, manager account
- Total Accounts is live from data-api dashboard/orderly/main cumulative_accounts (e.g. 1.44M) on home + partners
- phase9.py: /api/accounts/total, /api/explorer-stats/{lines,lines/{id},counters}, /api/refresh/status; scheduler on startup (+20s) and every 6h
  - blog: sitemap; new posts stored as metadata only (title/summary/cover/date) with a link to the full article on orderly.network
  - partners: page cards
  - docs: stored copy served, no automatic full-text re-scrape
- Updated/Live indicator on explorer, vaults, staking, board; dashboard already had one
- Deviations: $10 setup fee stays static (dex-api graduation fees need auth); /one copy kept in our own wording
- Tests: iteration 10 + test_phase9_live_api.py; regression passing (staking test tolerates <7 days)


## Phase 10 — Brand guidelines + trade polish (Dec 2026) — DONE
- /brand side nav: Overview (Phase 3 page) + Introduction, Logo, Color, Typography, Motion, Iconography, Mascot
  - built from the source's /brand/document.js (data in frontend/src/data/brand.json): source images/videos, real ZIP/SVG downloads, 16 swatches (click copies HEX), prev/next
  - WOO assets removed; descriptions are our own short text; mascot/sticker/plush artwork not embedded (Mascot page links to the official guidelines)
- /trade:
  - market-selector tabs Favourites/All/Crypto/TradFi/Community listed/New listings: /api/trade/categories built from /v1/public/info broker_id + created_time and /v1/public/rwa/info
  - favourites in localStorage, shared store, star in header + lists; "No favourites yet"
  - layout switcher (right/left/book-left via grid areas) and light/dark theme, both persisted
  - bell panel "No notifications"; language picker (English only until Phase 11)
- Vault charts: backend retries 4x with backoff (outside a 4-slot semaphore), persisted last-good, 300s TTL
- Tests: iteration 11 (224/224 backend) + fixes: mobile popovers anchored on screen, one-click switching between popovers, light theme placeholders/hover, uppercase HEX


## Phase 11 — 13 languages (Dec 2026) — DONE
- Languages: en, zh-Hans, zh-Hant, ja, ko, es, fr, de, pt, ru, uk, vi, pl
  - static files in frontend/src/locales/<lang>.json mapping English to the target language (1,433 strings each)
  - built by scripts/extract-i18n.js (Babel scan of JSX/JS + seed descriptions + scripts/extra-strings.json) and scripts/translate_i18n.py
  - translations: Orderly One's own locale files for strings of 3+ words; the rest generated once with Gemini 3 Flash (Emergent LLM key) with a trading glossary
- Runtime (lib/i18n.js):
  - i18next + a DOM translator (MutationObserver over text and placeholder/title/aria-label/alt); English fallback
  - skips .article-body (blog/proposal/campaign/marketplace bodies), .docs-prose, docs sidebar/toc and [data-i18n-skip]
  - Number/Date toLocale* use the chosen locale; sets <html lang>; localStorage orderly.lang; routes remount on change (no reload)
- LanguagePicker only on /one/* (header), /board, /board/:id and /trade; one site-wide setting
- Split headings (FAQ, Partners) translate as one phrase in non-English languages
- Mascot page unchanged (link-out accepted)
- Known limits: other split JSX sentences translate piece by piece; toFixed/compact formats ($2.84M, 2.46%) keep '.' decimals; the order-type 'Market' shares the 'Markets' translation
- Tests: iteration 12 (all JRN-112..118 pass, backend 224/224) + fixes for mixed-sentence fallback, split headings, missing labels, Sign in wrap
