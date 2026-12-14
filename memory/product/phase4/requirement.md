# Phase 4: Live DEX leaderboard (/board)
Version: phase-4. See ../overview.md. Builds on Phases 1–3.

Goal: a visitor opens /board on our site and sees a faithful clone of https://dex.orderly.network/en/board ("Explore DEXs built on Orderly"), with real live rankings.

Data (public, no key): https://dex-api.orderly.network
- GET /api/leaderboard?sort=volume|pnl|fee&period=today|daily|weekly|30d|90d&limit(≤50)&offset → data[] (brokerId, brokerName, logo, banner (base64), dexUrl, totalVolume, totalPnl, totalBrokerFee, totalFee, description, tokenAddress, tokenChain, telegramLink, discordLink, xLink, websiteUrl, lastUpdated), meta.total (currently 136 for 30d)
- GET /api/leaderboard/broker/{brokerId} → DEX detail
- GET /api/stats → total/graduated/demo DEX counts (allTime, new) for 30d
Backend proxies and caches these (~60s), keeps the last good copy, and serves images efficiently (the base64 logos/banners are large, so don't ship them all inline on the list if that slows the page).

## Functional requirements
- REQ-76 [always] The system shall show /board with the source hero "Explore DEXs built on Orderly" and its sub-copy.
- REQ-77 [always] The system shall show the source's headline counts from /api/stats (e.g. total DEXs, graduated, new in period) in the source's layout. (interpreted)
- REQ-78 [always] The system shall show a ranked list of DEXs with rank, logo, name, volume, builder revenue (broker fee) and the other columns the source shows.
- REQ-79 [event] When a visitor picks a period (the source's options among today, daily, weekly, 30d, 90d), the system shall reload rankings for that period.
- REQ-80 [event] When a visitor picks a sort (volume, PnL, fee), the system shall reorder the list by that metric.
- REQ-81 [always] The system shall page through all ranked DEXs (meta.total) the way the source does.
- REQ-82 [event] When a visitor opens a DEX, the system shall show its detail (banner, logo, description, stats, token info, Website/X/Telegram/Discord links), matching the source's interaction. (interpreted)
- REQ-83 [event] When a visitor clicks a DEX's site or social link, the system shall open it in a new tab. (no failure mode)
- REQ-84 [unwanted] If a DEX has no logo, then the system shall show its initials in a styled circle.
- REQ-85 [unwanted] If the leaderboard API fails, then the system shall show the last cached rankings.
- REQ-86 [unwanted] If no cache exists, then the system shall show "Leaderboard unavailable, please try again".
- REQ-87 [state] While rankings load, the system shall show skeleton rows.
- REQ-88 [always] The system shall show the source's "Build your DEX…" call to action linking to the real Orderly One URL in a new tab.
- REQ-89 [always] The system shall point every "Live DEXs" link (header, footer, FAQ "Live DEX Board") to /board.
- REQ-90 [always] The system shall keep /api/openapi.json up to date.

## Quality requirements
```
Q-15 Tag: Data.Accuracy
     Scale: rank #1 name and volume vs dex-api leaderboard for the same period/sort
     Meter: compare, 3 trials
     Must: same #1, <1% volume diff   Plan: exact to cache window
Q-16 Tag: Performance.Load
     Scale: ms to first ranked rows visible
     Meter: browser, 3 loads
     Must: 3000   Plan: 1500 (estimate)
Q-17 Tag: Visual.Fidelity
     Scale: side-by-side match with dex.orderly.network/en/board
     Meter: human
     Must: same sections, columns and controls   Plan: near pixel-close
Q-18 Tag: Device.Responsive
     Scale: horizontal page scroll at 390px
     Meter: browser
     Must: none (table may scroll inside its own container)   Plan: none
```

---
# Phase 4 (part B): Explorer (/explorer)

Goal: a visitor explores the Orderly chain inside our site at /explorer, a faithful clone of https://explorer.orderly.network (a Blockscout explorer), with live data.

Data (public, no key): https://explorer.orderly.network/api/v2 (Blockscout API v2): /stats, /main-page/blocks, /main-page/transactions, /main-page/indexing-status, /blocks, /blocks/{n}, /transactions, /transactions/{hash}, /addresses/{addr}, /addresses/{addr}/transactions, /tokens, /tokens/{addr}, /search?q=, plus stats-service /stats-service/api/v1/pages/main for charts. Proxy and cache through our backend (short TTL ~10–15s for latest blocks/txs).

- REQ-91 [always] The system shall show the explorer home with stats (total blocks, average block time, total transactions, wallet addresses, gas price, ETH price) as on the source.
- REQ-92 [always] The system shall show "Latest blocks" and "Latest transactions" lists that refresh with live data.
- REQ-93 [always] The system shall show the source's daily transactions chart.
- REQ-94 [event] When a visitor searches a block number, tx hash, or address, the system shall open the matching detail page.
- REQ-95 [unwanted] If the search has no match, then the system shall show "No results found".
- REQ-96 [always] The system shall provide pages for Blocks list, Block detail, Transactions list, Transaction detail, Address detail (balance, transactions, token transfers), Tokens list, Token detail.
- REQ-97 [always] The system shall paginate the list pages with the source's next/previous controls.
- REQ-98 [unwanted] If a hash/number/address does not exist, then the system shall show "Not found" with a link to the explorer home.
- REQ-99 [unwanted] If the explorer API fails, then the system shall show cached data or "Explorer data unavailable, please try again".
- REQ-100 [always] The system shall point every "Explorer" link to /explorer.

```
Q-19 Tag: Data.Accuracy
     Scale: latest block number difference vs explorer.orderly.network/api/v2/main-page/blocks
     Meter: compare, 3 trials
     Must: ≤ 30 blocks   Plan: ≤ 10
Q-20 Tag: Visual.Fidelity
     Scale: match with explorer.orderly.network layout (Blockscout look, Orderly theme)
     Meter: human
     Must: same sections and pages   Plan: near pixel-close
```
