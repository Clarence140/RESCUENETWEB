# Android download and verification

**RescueNet v1.4.0** was released on December 24, 2026 for Android 7.0 and later (versionCode 14).

[Download and verify](https://rescuenetweb.vercel.app/download) · [Gabay sa Filipino](https://rescuenetweb.vercel.app/fil/download) · [What’s new](https://rescuenetweb.vercel.app/updates) · [GitHub release](https://github.com/Clarence140/RESCUENETWEB/releases/tag/v1.4.0)

| Official Android release | Value |
| --- | --- |
| Published | December 24, 2026 |
| Package | `com.rescuenetmobile` |
| Version | 1.4.0 (14), Android 7.0+ |
| APK | [RescueNet-Android-v1.4.0-release.apk](https://github.com/Clarence140/RESCUENETWEB/releases/download/v1.4.0/RescueNet-Android-v1.4.0-release.apk) |
| Size | 114,024,189 bytes (114.02 MB) |
| [File SHA-256](https://github.com/Clarence140/RESCUENETWEB/releases/download/v1.4.0/RescueNet-Android-v1.4.0-release.apk.sha256) | `c23129d119f9073535d4f1bff3068a3861e701cec7d35d506576ad61df0b7391` |
| Signing certificate SHA-256 | `1eb1b5929f7f9d72811aebefd175ca69afb66e516bb5c29aac52d1f455cc1e5f` |

## Check the live release

The Download and Updates pages use [android-builds.json](../src/app/android-builds.json). The website serves a 303 redirect from `POST /api/download` to the versioned GitHub asset. The English and Filipino checkers compare the file size and SHA-256 in the browser. A matching digest identifies the published file. It does not certify hotline availability.

Run this from the website checkout with a local copy of the official APK. The command checks the configured size and digest without changing the live selection.

```sh
node scripts/activate-android-release.mjs --check-local "<path-to-apk>"
```

The mobile checkout stores the official APK and checksum under `dist/releases/v1.4.0/` when staged locally. They are distributed through GitHub Releases, outside Git.

## Future releases

1. Prepare a signed APK and checksum in the mobile project. Verify the public signing certificate and an in-place upgrade from the current public version.
2. Add the new candidate first in `builds` with English and Filipino notes, exact bytes, SHA-256 and a version-specific HTTPS asset URL. Keep the current public entry and leave `published` unchanged. Run the local check above.
3. After approval, publish both files in [RESCUENETWEB](https://github.com/Clarence140/RESCUENETWEB/releases) under the new version tag. Use `RescueNet-Android-v<version>-release.apk` and its matching `.apk.sha256` file.
4. Run `node scripts/activate-android-release.mjs` to verify the public APK, select it and record GitHub’s publication date. Check the public checksum file separately.
5. Update the [version history](android-version-history.md), run `npm run build` and check the redirect and both language pages locally. After deployment, repeat the public download and verify the digest again.
