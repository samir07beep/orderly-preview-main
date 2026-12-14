# Phase 9: Everything live, full explorer parity
Version: phase-9. See ../overview.md (F-22). Builds on Phases 1–8.

Goal (user's words): "for data like Explorer data and vault and anything that needs data, fetch it from the website and show it here… fetch all details… make it live… all transactions etc." Every page whose source shows data shows the same data, live from the source. The explorer gets every page and tab the real explorer.orderly.network has.

Current gaps (from the code audit):
- Explorer tabs and pages missing: tx Logs, Internal txns, State changes, Raw trace, User ops (if present); address Internal txns, Logs, Tokens, Coin balance history, Contract (code/ABI/read), Counters; block Withdrawals (if present); global Internal transactions list, Verified contracts, Top accounts, Charts & stats page (stats-service /api/v1/lines with sections Accounts, Transactions, Blocks, Gas…, each chart + resolutions), OP-stack menus Deposits (L1→L2), Withdrawals (L2→L1), Txn batches, Output roots (verified 200: /api/v2/optimism/deposits|withdrawals|batches|output-roots), market chart (/stats/charts/market). Addresses/smart-contracts list returned 422 with ?limit, so use the source's real params.
- Vaults: show more of api-sv info fields (e.g. valid_hpr, recovery_30d_apy, total_main_shares, gate status, sp_address/account, lifetime APY) and any per-vault LP / position / trade data the source app shows publicly. Add the list sparkline from performance_chart.
- Hardcoded numbers that must become live: "1M+" Total Accounts (home WhyOrderly + Partners), the Team investors (only if the source loads them from data), the Onboarding "$10 setup fee" (if the source pulls it from dex-api /api/graduation/fees or fee-options), and the FAQ chain count.
- Content seeded once (Partners, Blog, Docs): keep in sync with the source through a scheduled refresh (e.g. every 6h) plus on-startup refresh, so new blog posts / partners / docs edits appear automatically. Keep the stored copy as a fallback.

## Functional requirements
- REQ-162 [always] The system shall implement every explorer page and tab that explorer.orderly.network shows, using its live /api/v2 and stats-service data.
- REQ-163 [always] The explorer tx page shall show tabs Token transfers, Internal txns, Logs, State changes, Raw trace where the source has data.
- REQ-164 [always] The explorer address page shall show tabs Transactions, Token transfers, Tokens, Internal txns, Coin balance history, Logs, Contract (for contracts), and counters.
- REQ-165 [always] The explorer shall have a Charts & stats page that lists every stats-service chart by section, with resolution switching.
- REQ-166 [always] The explorer shall have pages for Internal transactions, Verified contracts, Top accounts, Deposits (L1→L2), Withdrawals (L2→L1), Txn batches, Output roots.
- REQ-167 [state] While the visitor is on explorer list pages (latest blocks/txs), the system shall auto-refresh live data as the source does.
- REQ-168 [always] The vault list and detail shall show every public field and chart the source app shows, including list sparklines.
- REQ-169 [always] The system shall show Total Accounts from a live public source instead of "1M+" (formatted like the source).
- REQ-170 [always] The system shall replace every remaining hardcoded data value that has a live public source with the live value.
- REQ-171 [event] When the scheduled refresh runs, the system shall upsert new or changed blog articles, partners and docs pages from the source.
- REQ-172 [unwanted] If a refresh or live fetch fails, then the system shall keep showing the last stored copy.
- REQ-173 [always] The system shall show a small "Live" or "Updated <time>" indicator on data-heavy pages (dashboard, explorer, vaults, staking, board). (interpreted)
- REQ-174 [always] The system shall keep /api/openapi.json up to date.

## Quality requirements
```
Q-39 Tag: Data.Completeness
     Scale: explorer pages/tabs on the source missing from ours
     Meter: side-by-side checklist of explorer.orderly.network menus + tabs
     Must: 0   Plan: 0
Q-40 Tag: Data.Accuracy
     Scale: values on 5 random explorer tx/address pages vs the source API
     Meter: compare
     Must: 5/5 match   Plan: 5/5
Q-41 Tag: Data.Freshness
     Scale: age of a new blog post/partner on the source before it shows here
     Meter: inspect refresh schedule + logs
     Must: ≤24h   Plan: ≤6h
Q-42 Tag: Data.Liveness
     Scale: hardcoded data numbers with a live source available
     Meter: code grep + review
     Must: 0   Plan: 0
```
