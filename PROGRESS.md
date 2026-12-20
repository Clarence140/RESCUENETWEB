# RescueNet website redesign progress

| Phase | Status | Outcome |
| --- | --- | --- |
| 0 · Discovery and proposal | Complete | Reviewed Kappa and the deployed RescueNet homepage in Microsoft Edge. Reviewed the mobile theme, typography, main screens and tools, tutorial captures, website routes, current release, and local APK metadata. Wrote the plan, design system, and asset inventory. |
| 1 · Landing and brand | Pending | Produce original artwork and implement the responsive landing page in the website workspace. |
| 2 · Product experience | Pending | Build a bilingual sample workflow and a keyboard-accessible tour of real Android screens. |
| 3 · Download and content | Pending | Add coverage, privacy, FAQ, tutorial, release and installation copy, and social metadata. |
| 4 · Release QA | Pending | Validate Edge and secondary browsers, viewport behavior, accessibility, and download, directory, feedback, and admin regressions. |

Phase 0 is a proposal and documentation phase. The live review used the current production site and Kappa reference. The next phase will open an edited local preview in Edge. Website implementation and deployment are pending.

Baseline verification passed for ESLint, the Next.js production build including its TypeScript check, and the local APK size and digest against the website’s release configuration. The build noted a parent-directory lockfile and selected the repository build root.

Suggested commit for this phase: `docs: plan RescueNet website redesign`
