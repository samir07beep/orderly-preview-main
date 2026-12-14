# Phase 7 Journeys (earlier journeys stay valid unless superseded)

- JRN-76 · steps: click Docs in the header, footer and home · expected: opens our /docs (same tab), not orderly.network/docs.
- JRN-77 · steps: open /docs/home · expected: source content, sidebar with source groups, top section tabs, "On this page" TOC.
- JRN-78 · steps: open /docs/build-on-omnichain/restful-api/public/get-builder-volume · expected: endpoint page with method/path, parameters and response rendered (no raw MDX tags); code block copy shows "Copied".
- JRN-79 · steps: click an internal link inside a docs page, then Next · expected: stays on our /docs; Next opens the following sidebar page.
- JRN-80 · steps: search "funding rate" in docs · expected: list of matching pages; clicking one opens it.
- JRN-81 · steps: search "zzqxv" · expected: "No results found".
- JRN-82 · steps: open /docs/does/not/exist · expected: "Page not found" with link to /docs/home.
- JRN-83 · steps: check page count via API/script · expected: ≥99% of sitemap URLs (~655) served.
- JRN-84 · steps: open a docs page with a wide table/code at 390px · expected: no page-level horizontal scroll; sidebar via menu button.
- JRN-85 · steps: click Terms of Service and Privacy Policy in footer · expected: open our /docs/introduction/terms-of-service and /docs/introduction/privacy-policy.
