# Android download handoff

The website uses src/app/android-builds.json for download redirects, version history and file comparisons. The first build is the candidate. The published field controls the public button and download counter. Keep the two separate until the public APK is verified.

## Publish 1.4.7

1. In the RESCUENETWEB GitHub repository, publish the signed file RescueNet-Android-v1.4.7-release.apk as an asset on release v1.4.7. A Git push of the website alone does not upload an APK.
2. From the website root run `node scripts/activate-android-release.mjs`. It streams the public file, checks its size and SHA-256, then changes the published field. It does not publish anything. A missing or different file leaves the selection unchanged. Investigate any mismatch instead of changing the expected hash.
3. Review the metadata diff. Run `npm run lint` and `npm run build`. Confirm the English and Filipino download and update pages say 1.4.7. Include the verified metadata change in the website commit.
4. After deployment, download through the website and verify the saved file with the page checker. Keep physical Android update testing pending until tested.

The reference file is 113881446 bytes. Package com.rescuenetmobile, versionCode 13. The checker compares bytes using SHA-256 locally in a secure browser context (HTTPS or localhost). It does not scan for malware or verify the signer independently. To check signing continuity use Android SDK apksigner verify --print-certs on the release APK and compare the certificate with the previous trusted release.
