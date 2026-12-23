# Android download

The last public release was v1.3.1. No verified asset is configured. Keep published null until v1.4.0 is approved.

1. Verify the signed v1.4.0 APK (code 14), the original signing certificate and an in-place update from v1.3.1.
2. Enter the release date, minimum Android version, exact bytes, SHA-256 and matching GitHub asset URL in src/app/android-builds.json. Check the certificate field against the APK.
3. After approval and upload, run node scripts/activate-android-release.mjs to verify the remote file before enabling downloads.
4. Run npm run build and check both languages, the download redirect and file checker before deployment.
