# Phase 6: Vaults, Staking, Marketplace, Governance
Version: phase-6. See ../overview.md (F-15..F-17). Builds on Phases 1–5.

Goal: the visitor browses Vaults, Staking, Marketplace and Governance inside our site with live real data. Deposit, withdraw, stake and vote actions are MOCKED (they open the existing Phase 5 demo wallet dialog).

Verified live data (public, no key):
- Vaults: https://api-sv.orderly.org/v1/public/strategy_vault/vault/info (all vaults: name, description, TVL, 30d APY, status, type…), /vault/overall_info (strategy_vaults_tvl, lifetime net PnL, count 11, LP count), /vault/performance_chart?vault_id=&type=PNL|TVL&time_range=24h|7d|30d|all_time
- Staking: https://api.orderly.org/v1/staking/overview (total_stake, daily usd_reward / total_staked_usd rows), /v1/staking/valor/pool_info (VALOR price, treasury pool value, next settlement date, ORDER price), /v1/staking/valor2/pool_info, /v1/staking/valor/batch_info
- Governance: Snapshot GraphQL https://hub.snapshot.org/graphql, space "orderlygov.eth" (proposals: id, title, body, state, choices, scores, scores_total, votes, start, end, author; votes list)
- Marketplace: clone https://marketplace.orderly.network (builder researches its data source)

## Functional requirements
### Vaults (/vaults, /vaults/:id)
- REQ-118 [always] The system shall show the source vault page layout with overall stats: total TVL, lifetime net PnL, vault count, LP count.
- REQ-119 [always] The system shall list every live vault with name, type, TVL, 30d APY, status.
- REQ-120 [event] When a visitor opens a vault, the system shall show its detail with description, stats and a TVL/PnL chart with ranges 24h, 7d, 30d, All.
- REQ-121 [event] When a visitor clicks Deposit or Withdraw, the system shall open the demo wallet dialog. (MOCKED)
### Staking (/staking)
- REQ-122 [always] The system shall show live total ORDER staked, ORDER price, VALOR price, treasury pool value, next settlement date.
- REQ-123 [always] The system shall show the daily rewards / total staked USD history chart from staking overview.
- REQ-124 [event] When a visitor clicks Stake, Unstake or Claim, the system shall open the demo wallet dialog. (MOCKED)
### Marketplace (/marketplace)
- REQ-125 [always] The system shall clone the marketplace page with its listings, categories and detail views using the source's real data. (interpreted)
- REQ-126 [unwanted] If marketplace data is unavailable, then the system shall show seeded listings captured from the source.
### Governance (/governance, /governance/:id)
- REQ-127 [always] The system shall list orderlygov.eth Snapshot proposals newest first with title, state (Active/Closed/Pending), end date, vote count.
- REQ-128 [event] When a visitor filters by state, the system shall show only proposals in that state.
- REQ-129 [event] When a visitor opens a proposal, the system shall show its formatted body, choices with live vote results (% and bars), and the voters list.
- REQ-130 [event] When a visitor clicks Vote, the system shall open the demo wallet dialog. (MOCKED)
### Shared
- REQ-131 [unwanted] If any live source fails, then the system shall show cached data or "Data unavailable, please try again".
- REQ-132 [always] The system shall point every Vaults, Staking, Marketplace, Governance link (header, footer, home "On Orderly" cards, trade top bar) to these internal pages.
- REQ-133 [always] The system shall keep /api/openapi.json up to date.

## Quality requirements
```
Q-26 Tag: Data.Accuracy
     Scale: % diff of total vault TVL and total ORDER staked vs source API
     Meter: compare 3 times
     Must: <1%   Plan: exact to cache window
Q-27 Tag: Trust.MockClarity
     Scale: actions that pretend a deposit/stake/vote succeeded
     Meter: browser click every action
     Must: 0   Plan: 0
Q-28 Tag: Device.Responsive
     Scale: page-level horizontal scroll at 390px on the new pages
     Meter: browser
     Must: none   Plan: none
Q-29 Tag: Content.Fidelity
     Scale: proposal body rendering (markdown headings, lists, links) vs Snapshot
     Meter: human spot check 2 proposals
     Must: 2/2   Plan: 2/2
```
