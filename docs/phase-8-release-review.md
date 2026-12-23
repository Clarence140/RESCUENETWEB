> Historical planning only. See [current release status](android-version-history.md) before publishing.

# Phase 8 release review · 2026-12-23

Website baseline 4a7b2a8. Local production build passed. Public download remains v1.4.5. The v1.4.7 public release is blocked on the GitHub asset.

## Evidence

- Next.js production build, ESLint and git diff --check passed. Next ignored an unrelated lockfile above the repository.
- Chrome rendered 12 English and Filipino routes at 1440 and 390 px (24 cases). Protected files matched the baseline. All 3,532 directory entries matched across 36 pages per language and width, including contact, location label, service, ordered numbers and source URLs. Search, cascading filters, reset and mobile horizontal scroll passed.
- English desktop and Filipino mobile browser tests passed for the five responders, Escape, the walkthrough, checklist persistence, download label, three real local APKs and invalid APK rejection. No browser requests were observed during file verification.
- The local download endpoint returned 303 to the configured v1.4.5 GitHub asset. Full GET returned 200, 113890066 bytes and SHA-256 5fc639f9d85e6026a07e91223ab963e04e2c021ced666e9f8f2c721098eebb35. The public Vercel Filipino download page also displayed v1.4.5.
- GitHub public releases listed only v1.4.5. The configured v1.4.7 URL returned HTTP 404. Local signed APK com.rescuenetmobile 1.4.7 (13), minimum API 24, 113881446 bytes. SHA-256 f98f0da2e888dff5a3856e56cc100e2b1904666c8afa5352b52788d0c9de7bd2. apksigner verified the expected certificate f6b11c893db7e887c81cac051c0e98f5444eaa5d0857d4f75105dbcd6ad7222f.
- No deployment, APK upload, authenticated admin test, live feedback write or physical phone test. No independent hotline accuracy audit or Lighthouse score.

## Before publishing

1. Follow [Android download handoff](android-download.md) after publishing the exact signed v1.4.7 asset. Run the activation script and repeat checks before promoting the new download. Never change the expected hash just to pass.
2. Confirm Vercel production settings for Firebase and request limits. CRON_SECRET was absent from local .env.local. Verify at least 32 characters in Vercel for the scheduled maintenance endpoint. Remote values were not inspected. Verify the scheduled run after deployment.
3. Test an in-place update on a physical phone, saved settings, audio, large text and GPS preview without sharing. Verify the deployed version and download checksum.

## Repeat

Use the Playwright setup in [the baseline guide](redesign-phase-1.md). Run npm run build and serve on localhost port 3417. Run node scripts/check-redesign.mjs. Set QA_PORT to 3417 for node scripts/check-release-ui.mjs, passing the mobile dist folder as the first argument to test real APKs. The latter script defaults to port 3480. Omit the folder to run only UI and rejection checks.
