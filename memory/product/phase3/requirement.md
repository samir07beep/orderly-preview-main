# Phase 3: Remaining internal pages
Version: phase-3. See ../overview.md. Builds on Phases 1–2.

Goal: every remaining footer/nav page that lives on orderly.network is cloned. Every destination the source sends to another Orderly site opens that real URL, so no "Coming soon" pages are left.

Scope (on orderly.network itself): /onboarding, /campaigns, /team, /faq, /careers, /brand.
External on the source (keep as new-tab links, matching the source hrefs): Orderly One, Marketplace (marketplace.orderly.network), Fees (docs trading-fees), Vaults/Staking (app.orderly.network), Governance (snapshot), Live DEXs (dex.orderly.network/board), Terms/Privacy (docs), Explorer, API docs.

## Functional requirements
- REQ-61 [always] The system shall render /onboarding with the source copy: "Builder onboarding." hero, the No-code vs SDK integration comparison, and the numbered onboarding steps (01 Create your Builder profile …).
- REQ-62 [always] The system shall render /team with "The Visionaries Behind Orderly", the co-founders Ran Yi and Terence Ng, the "Backed By the Best" investor logos, and the "Join the Team" CTA linking to /careers.
- REQ-63 [always] The system shall render /faq with "Frequently Asked Questions" and every source question and answer.
- REQ-64 [event] When a visitor clicks a FAQ question, the system shall expand its answer. (no failure mode)
- REQ-65 [always] The system shall render /careers with the source hero "Build the next chapter of DeFi." and the culture sections.
- REQ-66 [always] The system shall list open roles on /careers from the same real source the original uses (live where it is publicly available, otherwise seeded from the source). (interpreted)
- REQ-67 [unwanted] If no open roles are available, then the system shall show "No open roles right now".
- REQ-68 [always] The system shall render /campaigns with tabs All, Official, Community.
- REQ-69 [always] The system shall list campaigns from the same real source the original uses (live where it is publicly available, otherwise seeded). (interpreted)
- REQ-70 [event] When a visitor clicks a campaigns tab, the system shall show only campaigns of that type.
- REQ-71 [unwanted] If a tab has no campaigns, then the system shall show "No campaigns yet".
- REQ-72 [always] The system shall render /brand with the source brand kit sections (logos, colors, usage).
- REQ-73 [event] When a visitor clicks a brand asset download, the system shall download that asset file. (no failure mode)
- REQ-74 [always] The system shall route every header/footer link to either a built internal page or the source's real external URL in a new tab.
- REQ-75 [always] The system shall keep /api/openapi.json up to date with any new endpoints.

## Quality requirements
```
Q-11 Tag: Content.Completeness
     Scale: FAQ questions shown vs source /faq
     Meter: count compare
     Must: 100%   Plan: 100%
Q-12 Tag: Nav.Completeness
     Scale: header/footer links that land on "Coming soon"
     Meter: browser crawl of all nav links
     Must: 0   Plan: 0
Q-13 Tag: Device.Responsive
     Scale: horizontal scroll at 390px on the 6 new pages
     Meter: browser
     Must: none   Plan: none
Q-14 Tag: Reliability.Upstream
     Scale: campaigns/careers page renders if their live source fails
     Meter: inspect fallback
     Must: renders with seeded or empty state   Plan: seeded data
```
