# Android download

v1.3.1 remains the last public release. The v1.4.0 candidate is staged locally. Keep `published` null and the date empty until the approved GitHub release is public.

## Staged files

Use the files in the mobile repository under `dist/releases/v1.4.0/`. The older file directly under dist has the same filename but a different digest.

- `RescueNet-Android-v1.4.0-release.apk` copied unchanged from Phase 26 RC2, versionCode 14, Android 7.0+, 114,024,189 bytes
- `RescueNet-Android-v1.4.0-release.apk.sha256` naming that APK
- SHA-256 `c23129d119f9073535d4f1bff3068a3861e701cec7d35d506576ad61df0b7391`

The website reads the file details, signing certificate and paired update notes from `src/app/android-builds.json`. Run `node scripts/activate-android-release.mjs --check-local <path-to-staged-apk>` to check local size and hash without enabling downloads.

## After approval only

1. Publish both assets under tag `v1.4.0` in `Clarence140/RESCUENETWEB` with the mobile repository's `docs/github-release-v1.4.0.md`. Keep the exact filenames.
2. Run `node scripts/activate-android-release.mjs` to check the GitHub release, asset URL, size and downloaded bytes. It sets the publication date and selected version only after verification.
3. Run `npm run build` and verify both languages, the POST redirect and the checker before deployment. Verify the live APK and checksum file after deployment.

Phase 28 local testing covered the pending state and a separate simulated published state. No GitHub release or deployment was performed.
