# Phase 10: Missing design parts
Version: phase-10. See ../overview.md (F-20). Builds on Phases 1–9.

Goal: close the remaining visible gaps against the source.

## Functional requirements
### Brand Kit (https://orderly.network/brand, a client-rendered brand guidelines site; assets on oss.orderly.network/static/brand-guidelines/assets/)
- REQ-175 [always] The system shall turn /brand into the source's multi-page guidelines with its own side navigation, adding every page the source has (including Motion, Mascot, Iconography) alongside Logo, Color, Typography, Usage.
- REQ-176 [always] The system shall show each page's source images, videos/animations and downloads.
- REQ-177 [event] When a visitor clicks a download, the system shall download the real asset. (no failure mode)
- REQ-178 [event] When a visitor clicks a color swatch, the system shall copy its HEX value and show "Copied". (interpreted, only if the source has swatches)
### Trading screen (/trade)
- REQ-179 [event] When a visitor clicks the star on a market, the system shall add it to Favourites, saved in the browser.
- REQ-180 [always] The market selector shall show the source's category tabs (e.g. Favourites, All, Crypto, TradFi/Stocks/Commodities, Community listed, New) with markets assigned like the source.
- REQ-181 [unwanted] If Favourites is empty, then the system shall show "No favourites yet".
- REQ-182 [event] When a visitor picks a layout in the layout switcher, the system shall rearrange the panels as the source does and remember the choice.
- REQ-183 [event] When a visitor clicks the theme icon, the system shall switch the trade screen between dark and light themes and remember it. (interpreted)
- REQ-184 [event] When a visitor clicks the bell icon, the system shall show a notifications panel with the source's empty state. (interpreted)
- REQ-185 [event] When a visitor clicks the language icon, the system shall open the language picker (wired to Phase 11; until then English only). (interpreted)
### Vaults reliability
- REQ-186 [unwanted] If a vault sparkline chart request fails, then the system shall retry with backoff and fall back to the last stored chart.

## Quality requirements
```
Q-43 Tag: Visual.Completeness
     Scale: source Brand Kit pages missing from ours
     Meter: side-by-side nav compare
     Must: 0   Plan: 0
Q-44 Tag: Reliability.Sparklines
     Scale: vault rows without a sparkline after load, 3 loads
     Meter: browser
     Must: 0   Plan: 0
Q-45 Tag: Device.Responsive
     Scale: page-level horizontal scroll at 390px on brand pages and /trade
     Meter: browser
     Must: none   Plan: none
```
