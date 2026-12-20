# RescueNet website redesign progress

| Phase | Status | Outcome |
| --- | --- | --- |
| 0 · Discovery and proposal | Complete | Reviewed Kappa and the deployed RescueNet homepage in Microsoft Edge. Reviewed the mobile theme, typography, main screens and tools, tutorial captures, website routes, current release, and local APK metadata. Wrote the plan, design system, and asset inventory. |
| 1 · Landing and brand | Complete | Implemented the English and Filipino landing pages with original barangay art, an actual Android screen, localized download and hotline links, a three-step guide, and app features and coverage. Reviewed the live preview in Edge. |
| 2 · Product experience | Pending | Build a bilingual sample workflow and a keyboard-accessible tour of real Android screens. |
| 3 · Download and content | Pending | Add coverage, privacy, FAQ, tutorial, release and installation copy, and social metadata. |
| 4 · Release QA | Pending | Validate Edge and secondary browsers, viewport behavior, accessibility, and download, directory, feedback, and admin regressions. |

Phase 0 used the production site and Kappa reference. Phase 1 was reviewed on the local development server at `http://127.0.0.1:3000/` and `http://127.0.0.1:3000/fil`. Production deployment is pending.

Baseline verification passed for ESLint, the Next.js production build including its TypeScript check, and the local APK size and digest against the website’s release configuration. The build noted a parent-directory lockfile and selected the repository build root.

Phase 1 passed ESLint, the production build and TypeScript check, and Microsoft Edge checks for 22 language and viewport combinations from 320 to 1920 px. The Edge checks covered horizontal overflow, loaded hero images, keyboard menu controls, the language switch, and the download and hotline links.

Suggested Phase 1 commit: `feat: redesign the RescueNet landing page`
