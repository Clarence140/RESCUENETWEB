> Historical planning only. See [current release status](android-version-history.md) before publishing.

# RescueNet website redesign baseline

Captured 2026-12-22 from local production build be28dbb89cb091b6a30d7de48dea3c5e5e2fe5a620e3691cd7a690adc2fb9153. Next.js 16.5.0, Node 22.19.0, Playwright 1.63.0 with desktop Chrome. The mobile pass uses a narrow viewport, not a physical phone.

## Public route inventory

Each route has English and Filipino versions. The screenshots are full-page JPEGs. Columns show viewport widths in CSS pixels. Heights were 900 and 844 respectively.

| English | Filipino | Page owner | EN 1440 | EN 390 | FIL 1440 | FIL 390 |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | `/fil` | Home | [view](redesign-baseline/en-home-1440.jpg) | [view](redesign-baseline/en-home-390.jpg) | [view](redesign-baseline/fil-home-1440.jpg) | [view](redesign-baseline/fil-home-390.jpg) |
| `/how-it-works` | `/fil/how-it-works` | HowItWorks | [view](redesign-baseline/en-how-it-works-1440.jpg) | [view](redesign-baseline/en-how-it-works-390.jpg) | [view](redesign-baseline/fil-how-it-works-1440.jpg) | [view](redesign-baseline/fil-how-it-works-390.jpg) |
| `/download` | `/fil/download` | Download | [view](redesign-baseline/en-download-1440.jpg) | [view](redesign-baseline/en-download-390.jpg) | [view](redesign-baseline/fil-download-1440.jpg) | [view](redesign-baseline/fil-download-390.jpg) |
| `/updates` | `/fil/updates` | Updates | [view](redesign-baseline/en-updates-1440.jpg) | [view](redesign-baseline/en-updates-390.jpg) | [view](redesign-baseline/fil-updates-1440.jpg) | [view](redesign-baseline/fil-updates-390.jpg) |
| `/feedback` | `/fil/feedback` | feedback-form.tsx | [view](redesign-baseline/en-feedback-1440.jpg) | [view](redesign-baseline/en-feedback-390.jpg) | [view](redesign-baseline/fil-feedback-1440.jpg) | [view](redesign-baseline/fil-feedback-390.jpg) |
| `/hotline-sources` | `/fil/hotline-sources` | HotlineSources | [view](redesign-baseline/en-hotline-sources-1440.jpg) | [view](redesign-baseline/en-hotline-sources-390.jpg) | [view](redesign-baseline/fil-hotline-sources-1440.jpg) | [view](redesign-baseline/fil-hotline-sources-390.jpg) |

## Design and protection boundaries

- Home currently places a single round team illustration beside the headline and below the actions on narrow screens. Keep Download and Hotlines accessible before the interactive group. Keep the emergency notice, tutorial and coverage content reachable without hovering.
- Guides stack three steps followed by text-heavy detail cards. Pair actual app screens with these steps. Keep the independent-service disclaimer. The download page currently has a short numbered installation list and release metadata for 1.4.6. Do not point to 1.4.7 until the hosted file is verified.
- Both route trees under src/app use site-layout.tsx, site-chrome.tsx, language.ts and globals.css. site-pages.tsx owns the five non-feedback pages. content.tsx shares Steps, EmergencyStrip, PageHeading and SourcesLink. release.ts feeds the download and updates pages. Keep language switching and the skip link intact.
- Scope new styles under page-specific wrappers. Global typography, .container, .card, .button, the navigation and footer can affect protected screens. Preserve the footer-feedback section in site-chrome.tsx on every page, the feedback form, messages, thank-you animation and both feedback routes. Compare screenshots manually after any shared style edit.
- Admin inherits the English shell and wraps content in .admin-page. Preserve /cwcadmin and its feedback, downloads and call-feedback routes. Leave src/lib, Firestore rules and the eight API handlers unchanged (admin activity, feedback export, logout, session, download, feedback, maintenance feedback and mobile call feedback). No authenticated admin or write requests were tested.
- Add directory artwork outside Directory. Preserve the five columns, horizontal table scroll on small screens, source dates, service labels, coverage, district, address, numbers, links and filter controls. Keep the table scroll independent of the page.

## Directory evidence

The checked-in snapshot has 779 area entries across eight regions and 3,532 contacts with 5,081 phone entries and 3,711 source entries, counting repeats. Its mobileCommit is f82b73acdf07b99e661eb8f17ecd6b5f06c49769 and approved is false. This baseline checks preservation only. It does not establish current mobile parity, editorial approval, reachability of external sources or accuracy of phone numbers. No import or data rewrite was run.

## Repeat the checks

Run from a full Git checkout with the baseline commit available. In PowerShell, build and serve locally in one terminal.

```powershell
npm ci
npm run lint
npm run build
npm run start -- -H 127.0.0.1 -p 3417
```

In a second terminal, use installed Chrome and a separate Playwright installation. The temporary prefix keeps the website dependencies unchanged. Skip the install if Playwright is already resolvable.

```powershell
$tools = Join-Path $env:TEMP "rescuenet-web-qa"
npm install --prefix $tools --no-save playwright@1.63.0
$env:NODE_PATH = Join-Path $tools "node_modules"
node scripts/check-redesign.mjs
```

Compare .next/redesign-check to the linked captures before rebuilding. Do not overwrite the reference images during normal checks. Stop the local server with Ctrl+C when done.

## Phase 1 results

- Production build and ESLint passed. All 24 route/viewport combinations returned HTTP 200, had the expected language, a visible main heading, localized feedback link and no page-level horizontal overflow or uncaught page errors.
- Both languages and widths passed initial 24 rows, five columns, page size choices 10/24/50/100, empty search result, phone search, cascading region/province/locality and service selection, reset and pagination.
- At 100 rows per page, contact names, ordered phone lists and source URLs matched the snapshot across all 36 desktop pages per language and the first two mobile pages per language.
- The script checks protected tracked files against Git and captures screenshots for human comparison. It does not automatically compare pixels, test all filter combinations, submit feedback, initiate downloads or call phone numbers.
