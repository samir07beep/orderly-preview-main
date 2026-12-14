# Phase 9 Journeys (earlier journeys stay valid unless superseded)

- JRN-95 · steps: open a recent tx with logs/internal calls in /explorer · expected: tabs Token transfers, Internal txns, Logs, State changes, Raw trace (where the source has them), with data matching explorer.orderly.network for that hash.
- JRN-96 · steps: open a contract address · expected: tabs Transactions, Token transfers, Tokens, Internal txns, Coin balance history, Logs, Contract; counters shown.
- JRN-97 · steps: open Charts & stats · expected: every section/chart from stats-service; switching resolution redraws.
- JRN-98 · steps: open Internal transactions, Verified contracts, Top accounts, Deposits, Withdrawals, Txn batches, Output roots from the explorer menu · expected: each lists live rows matching the source and paginates.
- JRN-99 · steps: stay on explorer home for 20s · expected: new blocks/txs appear without reload; the "Live/Updated" indicator updates.
- JRN-100 · steps: open /vaults and a vault · expected: each row has a sparkline; detail shows the extra public fields (e.g. lifetime APY, share price, gate status) matching api-sv.
- JRN-101 · steps: open home and /partners · expected: Total Accounts shows a live number (not "1M+").
- JRN-102 · steps: check the refresh status endpoint or logs · expected: blog/partners/docs refresh is scheduled, and the last run time and counts are visible.
- JRN-103 · steps: open new explorer pages at 390px · expected: no page-level horizontal scroll.
