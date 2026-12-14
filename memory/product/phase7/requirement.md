# Phase 7: Full docs clone (/docs)
Version: phase-7. See ../overview.md (F-18). Builds on Phases 1–6.

Goal: every page of https://orderly.network/docs (~655 pages in the sitemap) is readable inside our site at /docs/..., same URL paths, with the source's sidebar navigation, search and look (Mintlify-style, Orderly theme).

Source facts (verified):
- Sitemap: https://orderly.network/docs/sitemap.xml → ~655 URLs (build-on-omnichain 350, sdks 209, introduction 49, strategy-vault 32, troubleshooting 6, ai-agents 5, release-notes 3, home 1).
- Each page has a markdown version: append ".md" (e.g. https://orderly.network/docs/home.md → text/markdown, with YAML front matter). MDX components (Card, Tabs, Accordion, Note/Warning/Tip, CodeGroup, ParamField/ResponseField, Steps…) appear inside and must be rendered, not shown as raw tags.
- Sidebar/navigation structure: take it from the source page (navigation JSON in the HTML/bundles) so groups and order match.

## Functional requirements
- REQ-134 [always] The system shall serve every sitemap page at the same path under /docs (e.g. /docs/home, /docs/build-on-omnichain/restful-api/public/get-builder-volume).
- REQ-135 [always] The system shall store the scraped docs in Mongo via an idempotent seed/scrape script (re-runnable, no duplicates).
- REQ-136 [always] The system shall show the source sidebar with the same groups and order, highlighting the current page.
- REQ-137 [always] The system shall show the source top tabs/sections (e.g. Introduction, Build on Omnichain, SDKs, Strategy Vault…) as on the source.
- REQ-138 [always] The system shall render markdown with headings, tables, lists, images, callouts, tabs, accordions, cards and code blocks with syntax highlighting.
- REQ-139 [event] When a visitor clicks a code block's copy button, the system shall copy the code and show "Copied".
- REQ-140 [always] The system shall show an "On this page" table of contents from the page headings.
- REQ-141 [event] When a visitor clicks an internal docs link, the system shall open our /docs page (never the live domain).
- REQ-142 [always] The system shall show Previous/Next page links in sidebar order.
- REQ-143 [event] When a visitor types in docs search, the system shall show matching pages by title and content.
- REQ-144 [unwanted] If search has no match, then the system shall show "No results found".
- REQ-145 [unwanted] If a docs path does not exist, then the system shall show "Page not found" with a link to /docs/home.
- REQ-146 [always] The system shall point every Docs link across the site (header, footer, home, onboarding, FAQ, perp anything, trade, etc.) to /docs, including Terms of Service and Privacy Policy docs pages.
- REQ-147 [always] The system shall keep /api/openapi.json up to date.

## Quality requirements
```
Q-30 Tag: Content.Completeness
     Scale: docs pages served vs sitemap URL count
     Meter: script compare
     Must: ≥99%   Plan: 100%
Q-31 Tag: Content.Fidelity
     Scale: raw MDX tags / broken components visible on a page
     Meter: browser scan of 20 random pages + human spot check 5
     Must: 0   Plan: 0
Q-32 Tag: Nav.Leakage
     Scale: links on docs pages pointing to orderly.network/docs (live domain)
     Meter: crawl 20 pages
     Must: 0   Plan: 0
Q-33 Tag: Performance.Load
     Scale: ms to docs page content visible
     Meter: browser 3 loads
     Must: 2500   Plan: 1000
Q-34 Tag: Device.Responsive
     Scale: page-level horizontal scroll at 390px (code blocks/tables scroll inside themselves)
     Meter: browser
     Must: none   Plan: none
```
