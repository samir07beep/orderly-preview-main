# Phase 11: Language switching
Version: phase-11. See ../overview.md (F-21). Builds on Phases 1–10.

User decisions: translate all menus, buttons and page text on every page; blog articles, docs pages and governance proposal bodies stay English. The language picker appears only on the Orderly One pages (/one/*, /board) and the trading screen (/trade), as on the source.

Languages (source hreflangs): en (default), zh-Hans 简体中文, zh-Hant 繁體中文, ja 日本語, ko 한국어, es Español, fr Français, de Deutsch, pt Português, ru Русский, uk Українська, vi Tiếng Việt, pl Polski.

## Functional requirements
- REQ-187 [always] The system shall show a language picker listing the 13 languages by native name on /one/*, /board (and /board/:id) and /trade.
- REQ-188 [event] When a visitor picks a language, the system shall switch all interface text (nav, menus, buttons, labels, headings, page copy, empty/error states, dialogs, footer) to that language without a page reload.
- REQ-189 [always] The system shall apply the chosen language to every page of the site, including pages without a picker. (interpreted: one site-wide setting)
- REQ-190 [event] When a visitor returns, the system shall restore the last chosen language from the browser.
- REQ-191 [always] The system shall keep blog article bodies, docs pages, governance proposal bodies, market symbols, DEX/partner names and live data values untranslated.
- REQ-192 [always] The system shall format numbers and dates per the chosen language (e.g. 1,234.5 / 1.234,5). (interpreted)
- REQ-193 [unwanted] If a string has no translation, then the system shall show the English text (never a raw key).
- REQ-194 [always] The system shall set the page <html lang> to the chosen language.
- REQ-195 [always] The system shall show the Brand Kit Mascot page's artwork in-app instead of linking out to Orderly. (carry-over fix)

## Quality requirements
```
Q-46 Tag: i18n.Coverage
     Scale: visible English UI strings left on 10 sampled pages after switching to Japanese (excluding REQ-191 content)
     Meter: browser scan
     Must: ≤3 per page   Plan: 0
Q-47 Tag: i18n.RawKeys
     Scale: raw translation keys visible (e.g. "nav.builders")
     Meter: browser scan all languages on 5 pages
     Must: 0   Plan: 0
Q-48 Tag: Layout.LongText
     Scale: overflow/clipping in German and Russian at 390px and 1440px
     Meter: browser screenshots
     Must: no page-level h-scroll   Plan: no clipping
```
