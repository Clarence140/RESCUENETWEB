# Android version history audit · 2026-12-23

The website archive is for display only. Only builds with known files and hashes belong in android-builds.json. Git commits below refer to Clarence140/RescueNet-Mobile. Version dates are configuration milestones, not proof of publication.

| Version | Android code | Commit | Evidence |
| --- | ---: | --- | --- |
| 1.0.0 | 1 | d22bb37, ff53c2a | Project initialized 2025-12-05. The in-app history dates the first release to 2026-01-01. |
| 1.1.0 | 2 | 592f8e8 | Metro Manila contacts including Caloocan |
| 1.2.0 | 3 | b9af80d | 33 more cities and provinces per constants/versionHistory.js |
| 1.3.0 | 4 | f3992e1 | 31 Metro Manila hotlines per the same history |
| 1.3.1 | 5 | 6ad4e6a | Removed version history UI. Earliest successful APK test with a hash found in this audit is bb9ecb3 on December 6, x86_64 Pixel 4. |
| 1.4.0 | 6 | 94ebb16 | Ilocos work includes 3246b12 and b6a7966. ARM64 debug-signed phone test documented in ffcf729. |
| 1.4.1 | 7 | c8e571d | Alarm sounds and district retention |
| 1.4.2 | 8 | 1e94496 | Voice recordings in 7ee041c, test build in ce485b0 |
| 1.4.3 | 9 | 2695b1b | Logo and confirmed location persistence in 6eb38ca |
| 1.4.4 | 10 | 6b162da | Signed release and reset layout. Earlier fixes include 499b965. |
| 1.4.5 | 11 | ef4620d | Privacy clarification. No new locations between 1.4.4 and 1.4.5. |
| 1.4.6 | 12 | ae71b3a | Developer page and donation removal in 72eb2b0 and d38a10c |
| 1.4.7 | 13 | 6f1c64c | Location dialog layout and Settings cleanup |

At 6f1c64c, constants/versionHistory.js still exports CURRENT_APP_VERSION as 1.4.6 for Settings, About and More Settings. Resolve before distribution if the in-app label must match. A rebuild requires fresh signature, byte count and hash checks before changing the website metadata.
