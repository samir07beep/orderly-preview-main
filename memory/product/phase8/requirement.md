# Phase 8: Orderly One clone (/one)
Version: phase-8. See ../overview.md (F-19). Builds on Phases 1–7 (reuses /board, the demo wallet dialog, /api/markets).

Goal: the Orderly One builder app (https://dex.orderly.network) is cloned inside our site, so no "Orderly One" link leaves the site. Its top nav (DEX leaderboard · Perpetual markets · Perp Anything · Distributor program · Boosted distributor) works inside our app. Sign-in, DEX creation and the referral/apply actions that need a wallet are MOCKED.

Source pages (Remix app, client-rendered; inspect its /assets/*.js bundles for copy and layout; public API https://dex-api.orderly.network/openapi.json):
- /en: "BUILD YOUR DEX OWN YOUR FUTURE" landing
- /en/board: already cloned as /board (move it under the Orderly One shell or link it from the nav)
- /en/markets: "Explore every perpetual market on Orderly", standard plus Community Listed (Perp Anything) markets, searchable by symbol or Builder name
- /en/markets/permissionless-listing: "If it has a price feed, it can be a perpetual market."
- /en/distributor: "Earn USDC by growing Orderly"
- /en/distributor/boosted: "Get paid to bring Builders to Orderly." with an application form
- /en/login: wallet sign-in, then the DEX creation flow

## Functional requirements
- REQ-148 [always] The system shall show the Orderly One shell (logo, nav DEX leaderboard / Perpetual markets / Perp Anything / Distributor program / Boosted distributor, Sign in) on all Orderly One pages.
- REQ-149 [always] The system shall render /one with the source landing copy, sections and CTAs.
- REQ-150 [always] The system shall render /one/markets with every live perpetual market, separating standard and Community Listed markets as on the source.
- REQ-151 [event] When a visitor searches markets by symbol or Builder name, the system shall filter the list.
- REQ-152 [unwanted] If no market matches, then the system shall show "No markets found".
- REQ-153 [event] When a visitor clicks a market, the system shall open our /trade/:symbol. (no failure mode)
- REQ-154 [always] The system shall render /one/permissionless-listing with the source copy and sections.
- REQ-155 [always] The system shall render /one/distributor with the source copy, the earnings explanation and any calculator or tiers the source shows.
- REQ-156 [always] The system shall render /one/distributor/boosted with the source copy and its application form fields.
- REQ-157 [event] When a visitor submits a valid boosted-distributor application, the system shall store it in our database and show a success message. (interpreted: stored locally, never sent to Orderly)
- REQ-158 [unwanted] If required fields are missing or invalid, then the system shall show inline field errors.
- REQ-159 [event] When a visitor clicks Sign in, Start Building, Get started, Create DEX, Launch your market, Register on Testnet or a referral/claim action, the system shall open the demo wallet dialog. (MOCKED)
- REQ-160 [always] The system shall repoint every link to dex.orderly.network, testnet-dex.orderly.network, dashboard.orderly.network and the Marketplace "My listings"/"Submit" links to internal pages or the demo wallet dialog.
- REQ-161 [always] The system shall keep /api/openapi.json up to date.

## Quality requirements
```
Q-35 Tag: Nav.Leakage
     Scale: links anywhere in the app pointing to *.orderly.network app domains (excluding image/CDN/API hosts)
     Meter: grep + browser crawl
     Must: 0   Plan: 0
Q-36 Tag: Data.Accuracy
     Scale: market count on /one/markets vs /v1/public/futures rows
     Meter: compare
     Must: equal   Plan: equal
Q-37 Tag: Trust.MockClarity
     Scale: actions that pretend a sign-in / DEX creation succeeded
     Meter: browser click each
     Must: 0   Plan: 0
Q-38 Tag: Device.Responsive
     Scale: page-level horizontal scroll at 390px
     Meter: browser
     Must: none   Plan: none
```
