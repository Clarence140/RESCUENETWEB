> Historical planning only. See [current release status](android-version-history.md) before publishing.

# Phase 8 release review · 2026-12-23

Website baseline 4a7b2a8. The local build passed. See [published Android assets](android-download.md) for current download information.

## Evidence

- Next.js production build, ESLint and git diff --check passed. Next ignored an unrelated lockfile above the repository.
- Chrome rendered 12 English and Filipino routes at 1440 and 390 px (24 cases). Protected files matched the baseline. All 3,532 directory entries matched across 36 pages per language and width, including contact, location label, service, ordered numbers and source URLs. Search, cascading filters, reset and mobile horizontal scroll passed.
- English desktop and Filipino mobile browser tests passed for the five responders, Escape, the walkthrough, checklist persistence, download label, three real local APKs and invalid APK rejection. No browser requests were observed during file verification.
- The redirect and download checks used development artifacts that have since been retired.
- No deployment, APK upload, authenticated admin test, live feedback write or physical phone test. No independent hotline accuracy audit or Lighthouse score.

## Follow-up at the time of review

1. The later [release verification](android-download.md) supersedes this deployment checklist.
2. Confirm Vercel production settings for Firebase and request limits. CRON_SECRET was absent from local .env.local. Verify at least 32 characters in Vercel for the scheduled maintenance endpoint. Remote values were not inspected. Verify the scheduled run after deployment.
3. Test an in-place update on a physical phone, saved settings, audio, large text and GPS preview without sharing. Verify the deployed version and download checksum.

## Repeat

Use the Playwright setup in [the baseline guide](redesign-phase-1.md). Run npm run build and serve on localhost port 3417. Run node scripts/check-redesign.mjs. Set QA_PORT to 3417 for node scripts/check-release-ui.mjs, passing the folder containing the published APK files as the first argument to test real APKs. The latter script defaults to port 3440. Omit the folder to run only UI and rejection checks.
