# Phase 1 Journeys

- JRN-1 · steps: open home page · expected: header shows Builders, Traders, Ecosystem, Docs, Campaigns; both announcement pills visible; hero "LAUNCH YOUR OWN PERP DEX" with "Start Building" and "Start Trading".
- JRN-2 · steps: open home, watch ticker and "Built on Orderly" strip · expected: both scroll continuously; ticker includes BTC, ETH, XAU, NVDA; strip includes Raydium, WOOFi Pro.
- JRN-3 · steps: open home, scroll to stats · expected: six stats labelled Total Trading Volume, TVL, 24h Trading Volume, Open Interest, Live builders, Chains; Total Trading Volume within 1% of api.orderly.org /v1/public/volume/stats perp_volume_ltd, formatted like "$200.34B".
- JRN-4 · steps: simulate Orderly API unavailable, open home · expected: page still renders; stats show cached values or "—"; no crash/blank page.
- JRN-5 · steps: scroll through home · expected: sections in order: 30-minutes steps (Connect/Customize/Earn) → Why Orderly? (6 cards, Battle-Tested shows live cumulative volume) → On Orderly (Orderly One, SDK & API, Perp Anything, Vaults) → Agentic Quick Start → final CTA → footer.
- JRN-6 · steps: in Agentic Quick Start click MCP Server, Skills, CLI tabs; click Copy · expected: command text changes per tab; Copy shows "Copied".
- JRN-7 · steps: enter "test@example.com" in newsletter, Sign Up · expected: "Thanks for subscribing!"; repeating same email shows "You're already subscribed".
- JRN-8 · steps: enter "notanemail" in newsletter, Sign Up · expected: "Please enter a valid email"; nothing stored.
- JRN-9 · steps: hover/click Builders in header · expected: dropdown with Orderly One, Onboarding, Perp Anything, Marketplace, Fees, Orderly SDKs, Demo DEX, AI & agents, Docs.
- JRN-10 · steps: click Docs · expected: real Orderly docs opens in new tab.
- JRN-11 · steps: click a not-yet-built page (e.g. Team) · expected: styled "Coming soon" page with link back home. (interpreted)
- JRN-12 · steps: click Dashboard (footer or Traders menu) · expected: /dashboard shows lifetime, YTD, 30d, 7d, 24h volume, TVL, open interest; volume chart rendered; markets table with rows (e.g. PERP_BTC_USDC) showing price, 24h change, volume, OI, funding.
- JRN-13 · steps: on dashboard type "BTC" in search; then "zzzz" · expected: only BTC rows; then "No markets found".
- JRN-14 · steps: click "24h Volume" header twice · expected: rows sort descending then ascending.
- JRN-15 · steps: open home at 390px width, open hamburger · expected: no horizontal scroll; mobile menu shows nav groups.
- JRN-16 · steps: GET /api/openapi.json · expected: 200 with API spec.
