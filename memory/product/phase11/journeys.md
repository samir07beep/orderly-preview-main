# Phase 11 Journeys (earlier journeys stay valid unless superseded)

- JRN-112 · superseded: [JRN-109 language part] · steps: on /trade open the language picker · expected: 13 languages by native name; English selected.
- JRN-113 · steps: pick 日本語 on /trade · expected: header, order form, tabs, buttons and panels switch to Japanese without reload; symbols and prices unchanged.
- JRN-114 · steps: then go to /, /dashboard, /explorer, /vaults · expected: menus, headings and page text are in Japanese; no picker shown on these pages; live numbers formatted correctly.
- JRN-115 · steps: open a blog article and a docs page · expected: body text stays English; surrounding menus are Japanese.
- JRN-116 · steps: reload, then close and reopen the site · expected: Japanese is still applied.
- JRN-117 · steps: on /one switch to Deutsch, then Русский, at 390px · expected: text switches; no page-level horizontal scroll; no raw keys visible.
- JRN-118 · steps: switch back to English · expected: the whole site returns to English.
- JRN-119 · steps: open /brand/mascot · expected: mascot artwork shown in-app, no link out to Orderly.
