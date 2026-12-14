# Phase 6 Journeys (earlier journeys stay valid unless superseded)

- JRN-66 · steps: click Vaults, Staking, Governance in footer and the home "Vaults" card · expected: open our internal pages, not app.orderly.network / snapshot.
- JRN-67 · steps: open /vaults · expected: total TVL within 1% of api-sv overall_info strategy_vaults_tvl; vault count 11 (live); list includes "Orderly OmniVault" with TVL and APY.
- JRN-68 · steps: open Orderly OmniVault, switch chart 7d → All, click Deposit · expected: description + chart redraw; Deposit opens demo wallet dialog, nothing deposited.
- JRN-69 · steps: open /staking · expected: total ORDER staked (~97M) within 1% of /v1/staking/overview total_stake; VALOR price, treasury value, next settlement date shown; history chart rendered.
- JRN-70 · steps: click Stake · expected: demo wallet dialog; no success message.
- JRN-71 · steps: open /marketplace, open a listing · expected: listings like the source; detail view opens.
- JRN-72 · steps: open /governance · expected: proposals newest first incl. "[Proposal #18] Community Vote to Delist" with state, end date, votes.
- JRN-73 · steps: filter Closed, open a closed proposal · expected: only closed shown; detail shows body, choices with % bars matching Snapshot scores, voters list.
- JRN-74 · steps: click Vote on an active proposal · expected: demo wallet dialog; no vote recorded.
- JRN-75 · steps: open the new pages at 390px · expected: no page-level horizontal scroll.
