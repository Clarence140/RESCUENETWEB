# RescueNet website redesign progress

| Phase | Status | Outcome |
| --- | --- | --- |
| 0 · Discovery and proposal | Complete | Reviewed Kappa and the deployed RescueNet homepage in Microsoft Edge. Reviewed the mobile theme, typography, main screens and tools, tutorial captures, website routes, current release, and local APK metadata. Wrote the plan, design system, and asset inventory. |
| 1 · Landing and brand | Complete | Implemented the English and Filipino landing pages with original barangay art, an actual Android screen, localized download and hotline links, a three-step guide, and app features and coverage. Reviewed the live preview in Edge. |
| 2 · Product experience | In progress | Added an accessible bilingual tour of actual Android home and action-plan screens. The sample workflow remains open. |
| 3 · Download and content | In progress | Added a bilingual project explanation and seven expandable FAQs. Tutorial, privacy, and social metadata work remains open. |
| 4 · Release QA | Pending | Validate Edge and secondary browsers, viewport behavior, accessibility, and download, directory, feedback, and admin regressions. |

Phase 0 used the production site and Kappa reference. Phase 1 was reviewed on the local development server at `http://127.0.0.1:3000/` and `http://127.0.0.1:3000/fil`. Production deployment is pending.

Baseline verification passed for ESLint, the Next.js production build including its TypeScript check, and the local APK size and digest against the website’s release configuration. The build noted a parent-directory lockfile and selected the repository build root.

Phase 1 passed ESLint, the production build and TypeScript check, and Microsoft Edge checks for 22 language and viewport combinations from 320 to 1920 px. The Edge checks covered horizontal overflow, loaded hero images, keyboard menu controls, the language switch, and the download and hotline links.

Suggested Phase 1 commit: `feat: redesign the RescueNet landing page`
## Phase 2 · Product experience and FAQ · 2026-12-20

| Check | Status | Outcome |
|---|---|---|
| RescueNet explanation | ✅ Added | Bilingual independent-project description explains the app’s purpose and limits. Conversation bubbles show the area → service → contact flow without fake phone numbers or dispatch claims. |
| Actual app screenshots | ✅ Added | Home screen remains in the hero; a real Filipino action-plan capture now appears in the interactive app tour beside its matching explanation. |
| Interactive screenshot tour | ✅ Added | Visitors can select Home or Action Plan; the actual screenshot, alt text, and localized explanation change together. |
| FAQ | ✅ Added | Seven bilingual, expandable answers cover purpose, offline use, calls, coverage, location sharing, Panic Alarm, and download requirements. |
| RescueNet-only identity | ✅ Confirmed | No Kappa or turtle copy or assets are used on the RescueNet site. |
| Live preview and targeted checks | ✅ Complete | In Edge, checked English and Filipino home routes, switched Home and Action Plan screenshots, opened a Filipino FAQ, and confirmed the footer FAQ and download links. Desktop layout looked good. ESLint and `tsc --noEmit --incremental false` passed. |
| Responsive and full release regression | 🟡 Pending | The new sections still need narrow phone and tablet viewport checks, and the entire site still needs its release regression. No production deployment was made. |
| Navigation header correction | ✅ Restored | Restored the original app icon in the small navigation header. The requested visual improvement is for the main hero phone presentation, not this navigation logo. |

The Android preview image was copied from the user-provided RescueNet tutorial materials into `src/app/home-assets/action-plan.jpg`. The mobile repository was not modified.

## Website improvement plan · Hero and interaction

| Phase 1 check | Status | Outcome |
|---|---|---|
| Restore navigation logo | ✅ Complete | Reverted the unrequested standalone mark and restored the existing app icon. |
| Inspect current hero implementation | ✅ Complete | Identified the right-side phone preview and existing screenshot assets as the target area. |
| Inspect reference interaction | ✅ Complete | Reviewed the supplied page live. Its engagement comes from a speech bubble, changeable sample values, and a selectable app-screen tour. Adapt these patterns to RescueNet’s real app flow; do not reuse Kappa branding or mascot. |
| Phase 1 sign-off | ✅ Complete | Scope is confirmed: Phase 2 updates the main hero’s right-side phone presentation. Hotline search/table and feedback/admin behavior remain out of scope. |

Suggested commit for Phase 1: `fix: restore RescueNet navigation logo`.
