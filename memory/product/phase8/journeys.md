# Phase 8 Journeys (earlier journeys stay valid unless superseded)

- JRN-86 · steps: click "Orderly One" in the header/footer, and "Start Building" on home · expected: Orderly One opens internally at /one; Start Building opens the demo wallet dialog or /one (no external domain).
- JRN-87 · steps: on /one use the nav: DEX leaderboard, Perpetual markets, Perp Anything, Distributor program, Boosted distributor · expected: each opens its internal page with the source copy.
- JRN-88 · steps: open /one/markets · expected: market count equals live /v1/public/futures rows; standard and Community Listed markets shown separately.
- JRN-89 · steps: search "ETH", then "zzzz"; click an ETH market · expected: filtered list; then "No markets found"; clicking opens /trade/PERP_ETH_USDC.
- JRN-90 · steps: on /one/distributor/boosted submit an empty form, then a valid one · expected: inline errors; then a success message, with the application saved in our DB.
- JRN-91 · steps: click Sign in, Create DEX, Launch your market · expected: demo wallet dialog each time; nothing pretends success.
- JRN-92 · steps: on /marketplace click "My listings" and "Submit" · expected: demo wallet dialog (not dex.orderly.network).
- JRN-93 · steps: crawl links across the app · expected: no link to dex./testnet-dex./dashboard./app./explorer./marketplace.orderly.network or orderly.network/docs.
- JRN-94 · steps: open the Orderly One pages at 390px · expected: no page-level horizontal scroll.
