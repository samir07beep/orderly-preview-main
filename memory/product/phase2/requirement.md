# Phase 2: Perp Anything, Partners, Blog
Version: phase-2. See ../overview.md. Builds on Phase 1 (global header/footer, /api/stats, /api/markets, Coming soon pages).

Goal: the visitor can browse the Perp Anything, Partners and Blog pages as on orderly.network, with live numbers where the source shows them and fixed content seeded from the real site.

## Functional requirements
### Perp Anything (/perp-anything)
- REQ-37 [always] The system shall show the "PERP ANYTHING™" hero, "List a Perpetual Market for Any Asset" and the source sub-copy.
- REQ-38 [always] The system shall show "Launch your market" and "Read full docs" buttons.
- REQ-39 [always] The system shall show live "Total trading volume" and "Active markets" counts from the Phase 1 backend.
- REQ-40 [always] The system shall show a scrolling market ticker with live price and 24h change % per market (e.g. BTC-PERP, XAU (Gold)-PERP, NVDA-PERP).
- REQ-41 [always] The system shall color positive 24h change green and negative red.
- REQ-42 [always] The system shall show every other section of the source /perp-anything page in source order with source copy (how it works, the 25,000 USDC refundable deposit, revenue/fee model, FAQ, CTA).
- REQ-43 [event] When a visitor clicks a FAQ question, the system shall expand its answer. (no failure mode)
### Partners (/partners)
- REQ-44 [always] The system shall show "Explore Orderly's Unified Ecosystem" with live Total Accounts, Total Trading Volume, Supported chains.
- REQ-45 [always] The system shall show filter tabs All, Builder, Ecosystem, Product, each with its count.
- REQ-46 [always] The system shall seed every partner listed on the source page (name, category, description, logo, Visit URL).
- REQ-47 [event] When a visitor clicks a filter tab, the system shall show only partners of that category.
- REQ-48 [always] The system shall show 12 partner cards per page with numbered pagination.
- REQ-49 [event] When a visitor clicks "Visit", the system shall open the partner URL in a new tab. (no failure mode)
- REQ-50 [unwanted] If a partner logo fails to load, then the system shall show the partner's initial in a styled circle. (interpreted)
### Blog (/blog, /blog/:slug)
- REQ-51 [always] The system shall show "Blog" heading, "Insights, updates, and deep dives from the Orderly team." and a Featured article.
- REQ-52 [always] The system shall show category tabs All, Announcements, Product, Educational, Thought-Leadership, Ecosystem Spotlight, Updates.
- REQ-53 [always] The system shall seed at least the 30 most recent real articles from orderly.network/blog with title, category, date, summary, read time, cover image and full body. (interpreted)
- REQ-54 [always] The system shall list articles newest first with category, date, title, summary, "X min read".
- REQ-55 [event] When a visitor clicks a category tab, the system shall show only that category's articles.
- REQ-56 [unwanted] If a category has no articles, then the system shall show "No articles yet".
- REQ-57 [always] The system shall paginate the list with numbered pages.
- REQ-58 [event] When a visitor clicks an article, the system shall open /blog/:slug with cover, title, date, read time and formatted body (headings, lists, images, links).
- REQ-59 [unwanted] If the slug does not exist, then the system shall show "Article not found" with a link to the blog.
- REQ-60 [always] The system shall serve blog and partner data from backend API endpoints listed in /api/openapi.json.

## Quality requirements
```
Q-7  Tag: Content.Completeness
     Scale: partners seeded vs source page total (All count)
     Meter: compare to orderly.network/partners
     Must: 100%   Plan: 100%
Q-8  Tag: Content.Fidelity
     Scale: blog article body matches source (no missing sections, images not broken/stretched)
     Meter: human spot check of 3 articles
     Must: 3/3   Plan: 3/3
Q-9  Tag: Data.Accuracy
     Scale: % diff of Perp Anything ticker prices vs /api/markets
     Meter: compare, 3 trials
     Must: <1%   Plan: within cache window
Q-10 Tag: Device.Responsive
     Scale: horizontal scroll / overlap at 390px on all 3 pages
     Meter: browser screenshots
     Must: none   Plan: none
```
