# Phase 1 — Landing page, global shell, live data, stats dashboard
Version: phase-1. See ../overview.md for integrations, UI rules, edge cases.

Goal: a visitor lands on a pixel-close clone of orderly.network's homepage with real live network numbers, and can open a live stats dashboard.

## Functional requirements
- REQ-1 [always] The system shall show a header with the Orderly logo and nav items "Builders", "Traders", "Ecosystem", "Docs", "Campaigns".
- REQ-2 [event] When a visitor hovers or clicks a nav item with children, the system shall show its dropdown with the footer-matching links. (no failure mode)
- REQ-3 [always] The system shall show announcement pills "Demo DEX - explore the Orderly trading experience" and "Perp Anything - if it has a price feed, it can be a perp".
- REQ-4 [always] The system shall show the hero heading "LAUNCH YOUR OWN PERP DEX" with sub-copy "Your brand. Your fees. List any market."
- REQ-5 [always] The system shall show "Start Building" and "Start Trading" buttons in the hero.
- REQ-6 [always] The system shall show a continuously scrolling ticker of market names (XAU, BTC, ETH, SOL, NVDA, TSLA, XAG, BNB, XRP, AAPL, DOGE, LINK, MSFT, AVAX, SUI, AMZN, HYPE, AAVE, META, LTC, COIN, NEAR, AMD, UNI).
- REQ-7 [always] The system shall show a "Built on Orderly" scrolling strip with Vanta, ALPIX, Raydium, FastX, rwaperp, WOOFi Pro, BTSE DEX, Aden, FillX, pangolin.
- REQ-8 [always] The system shall show six live stats: "Total Trading Volume", "TVL", "24h Trading Volume", "Open Interest", "Live builders", "Chains".
- REQ-9 [always] The system shall source each stat value from the Orderly public API via the backend.
- REQ-10 [always] The system shall format money stats as $X.XXB / $X.XXM.
- REQ-11 [unwanted] If the Orderly API fails, then the system shall serve the last cached value.
- REQ-12 [unwanted] If no cached value exists, then the system shall show "—" for that stat.
- REQ-13 [always] The system shall show "From zero to a live DEX in 30 minutes" with steps 1 Connect, 2 Customize, 3 Earn.
- REQ-14 [always] The system shall show "Why Orderly?" with cards Deep Shared Liquidity, Omnichain by Default, You own the economics, Ship Fast, Self Custody, Battle-Tested.
- REQ-15 [always] The system shall show the live cumulative volume inside the Battle-Tested card.
- REQ-16 [always] The system shall show "On Orderly" cards: Orderly One, SDK & API, Perp Anything, Vaults.
- REQ-17 [always] The system shall show "Agentic Quick Start" with "AI Agent" and "Developer" panels.
- REQ-18 [event] When a visitor clicks a tab among "MCP Server", "Skills", "CLI", the system shall show that tab's install command.
- REQ-19 [event] When a visitor clicks a "Copy" button, the system shall copy the text to the clipboard and show "Copied".
- REQ-20 [unwanted] If clipboard access is denied, then the system shall leave the text selectable without an error popup. (interpreted)
- REQ-21 [always] The system shall show the final CTA "The best time to launch was yesterday." with "Start Building" and "Talk to Us".
- REQ-22 [event] When a visitor submits a valid email in the newsletter, the system shall store it and show "Thanks for subscribing!". (interpreted)
- REQ-23 [unwanted] If the email is invalid, then the system shall show "Please enter a valid email".
- REQ-24 [unwanted] If the email is already subscribed, then the system shall show "You're already subscribed".
- REQ-25 [always] The system shall show a footer with columns Builders, Traders, Ecosystem, About plus "All systems operational.", "© 2026 Orderly Network", Terms of Service, Privacy Policy.
- REQ-26 [event] When a visitor clicks an external destination (Docs, Demo DEX, Explorer, Start Trading, Buy ORDER), the system shall open the real Orderly URL in a new tab. (no failure mode)
- REQ-27 [event] When a visitor clicks a link to a not-yet-built internal page, the system shall show a styled "Coming soon" page with a link home. (interpreted)
- REQ-28 [event] When a visitor clicks "Dashboard", the system shall open the /dashboard stats page. (no failure mode)
- REQ-29 [always] The dashboard shall show headline stats: lifetime, YTD, 30d, 7d, 24h volume, TVL, open interest.
- REQ-30 [always] The dashboard shall show a volume history chart from Orderly public data.
- REQ-31 [always] The dashboard shall show a markets table with symbol, mark price, 24h change %, 24h volume, open interest, funding rate for every active market.
- REQ-32 [event] When a visitor types in the market search, the system shall filter rows by symbol.
- REQ-33 [unwanted] If no market matches, then the system shall show "No markets found".
- REQ-34 [event] When a visitor clicks a column header, the system shall sort the table by that column.
- REQ-35 [state] While data is loading, the system shall show skeleton placeholders.
- REQ-36 [always] The backend shall expose /api/openapi.json.

## Quality requirements
```
Q-1  Tag: Data.Accuracy
     Scale: % difference between shown Total Trading Volume and api.orderly.org perp_volume_ltd
     Meter: curl compare, 3 trials
     Must: <1%   Plan: exact to cache window
Q-2  Tag: Performance.Load
     Scale: ms to landing hero visible
     Meter: browser, 3 loads
     Must: 3000   Plan: 1500 (estimate)
Q-3  Tag: Reliability.UpstreamFailure
     Scale: page renders with Orderly API unreachable
     Meter: block upstream, load page
     Must: renders with "—" or cached   Plan: cached values
Q-4  Tag: Visual.Fidelity
     Scale: side-by-side similarity to orderly.network (layout, colors, section order)
     Meter: human
     Must: same section order and dark/purple theme   Plan: near pixel-close
Q-5  Tag: Device.Responsive
     Scale: horizontal scroll / overlap at 390px and 1440px
     Meter: browser screenshots
     Must: none   Plan: none
Q-6  Tag: Upstream.RateLimit
     Scale: upstream calls per minute regardless of visitor count
     Meter: backend logs
     Must: <=60   Plan: <=10
```
