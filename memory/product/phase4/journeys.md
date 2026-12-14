# Phase 4 Journeys (JRN-1..38 stay valid except as superseded)

- JRN-39 · superseded: [JRN-31 for "Live DEXs" only] · steps: click "Live DEXs" in header/footer · expected: opens our /board page (same tab), not dex.orderly.network.
- JRN-40 · steps: open /board · expected: hero "Explore DEXs built on Orderly"; headline DEX counts shown; ranked rows with rank, logo, name, volume, builder revenue; #1 matches dex-api /api/leaderboard for the default period/sort (e.g. Vanta).
- JRN-41 · steps: switch period (e.g. to 30d then today) · expected: numbers/order change to match the API for that period.
- JRN-42 · steps: switch sort to fee, then PnL · expected: list reorders by that metric, descending.
- JRN-43 · steps: go to next page / load more · expected: further DEXs appear with continuing rank numbers, up to meta.total.
- JRN-44 · steps: open a DEX (e.g. Vanta) · expected: detail shows banner, logo, description, stats and Website/X/Telegram links; links open in new tab.
- JRN-45 · steps: view a DEX with no logo · expected: initials circle, no broken image.
- JRN-46 · steps: open /board at 390px · expected: no page-level horizontal scroll; rows readable.
- JRN-47 · steps: click "Build your DEX" CTA · expected: real Orderly One URL opens in new tab.
- JRN-48 · steps: click "Explorer" in header/footer · expected: opens our /explorer (not explorer.orderly.network).
- JRN-49 · steps: open /explorer · expected: stats tiles, daily transactions chart, Latest blocks and Latest transactions with numbers close to the live source.
- JRN-50 · steps: click a block, then one of its transactions, then the from-address · expected: block detail → tx detail (hash, status, from/to, value, fee) → address page with balance and tx list.
- JRN-51 · steps: paste a real tx hash in search · expected: tx detail page opens.
- JRN-52 · steps: search "0xdeadbeef" · expected: "No results found".
- JRN-53 · steps: open /explorer/tx/0x000…bad · expected: "Not found" with link home.
- JRN-54 · steps: open Blocks list, go to next page · expected: older blocks shown.
- JRN-55 · steps: open /explorer at 390px · expected: no page-level horizontal scroll.
