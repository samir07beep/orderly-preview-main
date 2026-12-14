# Phase 5 Journeys (earlier journeys stay valid unless superseded)

- JRN-56 · steps: click "Start Trading" on home, and "Demo DEX" pill · expected: both open our /trade (BTC default), not external domains.
- JRN-57 · steps: open /trade/PERP_BTC_USDC · expected: header shows BTC mark price within 0.5% of the API, 24h change, volume, OI, funding + countdown; candle chart rendered; order book and recent trades filled.
- JRN-58 · steps: watch for 15 seconds · expected: order book and trades update without reload.
- JRN-59 · steps: switch timeframe to 1h, then 1D · expected: chart redraws with that interval.
- JRN-60 · steps: open market selector, type "ETH", pick PERP_ETH_USDC · expected: URL becomes /trade/PERP_ETH_USDC; header, chart, book and trades all show ETH.
- JRN-61 · steps: open /trade/PERP_FAKE_USDC · expected: lands on BTC market.
- JRN-62 · steps: enter price/quantity, click Buy/Long · expected: Connect Wallet dialog opens; no order is placed.
- JRN-63 · steps: click Connect Wallet, pick MetaMask · expected: wallet list shown; then "Demo mode: wallet connection is not available in this preview"; still disconnected.
- JRN-64 · steps: view positions panel · expected: empty state asking to connect wallet.
- JRN-65 · steps: open /trade at 390px · expected: no page-level horizontal scroll; chart/book/trades reachable.
