# RescueNet Philippines website plan

## Product assessment

RescueNet serves people in the Philippines who want to look up a local emergency contact or prepare before they need one. The Android app groups contacts by location and service. Its main entry points are Sunog, Rescue, Kalsada, Krimen, Medikal na Emergency, and Kuryente at Serbisyo. Rescue asks what kind of incident is happening. Kalsada uses the type of road and vehicle situation. The app also includes situation-specific guides, a Panic Alarm that plays locally, and optional location sharing. Treat the website as an independent reference and download destination. Calls are placed from the phone, and location sharing uses the visitor’s chosen app.

The live website has bilingual public pages, a source-backed hotline table, a versioned APK download and installation guide, release notes, and feedback. Its homepage opens with the responder emblem, a download button, and three steps. The first screen could show what the app looks like and make the difference between downloading and looking up a hotline clearer. The public directory covers supported locations in eight Luzon regions, with availability varying by place and service. Describe any expansion as a possibility.

Kappa gives visitors a short path from the headline to a hands-on demo, then shows actual screens with captions and explicit navigation. Its large illustration establishes the brand quickly and its section spacing helps the reader follow that sequence. For RescueNet, use the same principle of teaching one real action at a time. Give the app screen visual priority and use calm editorial illustration appropriate to an emergency reference. [Kappa reference](https://getkappa.vercel.app) · [Current RescueNet site](https://rescuenetweb.vercel.app)

The supplied Kappa page was reviewed live in Edge. Relevant interaction references are its speech-bubble prompt, selectable sample values, and labeled app-screen tour. For RescueNet, use authentic app screens and feature descriptions. Do not add Kappa’s turtle or money simulator. Preserve the existing hotline directory/search, feedback form, and feedback admin behavior while updating the hero.

## Proposed experience

| Section | What the visitor can do |
| --- | --- |
| Hero | Understand the product, open the official Android download, or go straight to the hotline directory. See an actual Android screen alongside an original neighborhood illustration. |
| How it works | Learn the three steps from choosing a location and service to checking the contact. Use concise copy and app terminology. |
| Try a sample | Pick a sample area and one of three situations, such as a power outage, rescue, or roadside trouble. Show the relevant selection path and a clearly labeled example result. Link to the full directory for real contacts. |
| Inside the app | Browse actual Android screens for location selection, hotlines, guides, Panic Alarm, and Share Location. Provide labeled feature controls, previous and next, and keyboard-accessible enlargement. |
| Everyday scenarios and coverage | Explain how someone might look up help during a power outage, prepare before a storm, or share their location with family. List the eight Luzon regions where there are published contacts and explain that listings depend on area and service. |
| Project story and tutorial | Explain why the developer put local references in one place. Offer the existing Android walkthrough with captions and playback controls. |
| FAQ and privacy | Explain Android compatibility, offline app features, calls and internet connectivity, location permissions and sharing, directory coverage, and feedback retention. Match the current policy and code before publishing. |
| Download and footer | Offer the approved APK, release details, installation instructions, optional file verification, feedback, language options, and useful public links. |

The hero’s proposed English headline is **Find the right emergency contact.** The Filipino counterpart is **Hanapin ang tamang emergency contact.** Use **Download for Android / I-download sa Android** and **Find local hotlines / Maghanap ng hotline** as the two immediate paths. Put the simulator farther down the page with a nearby **Try a sample / Subukan ang halimbawa** link. Show grounded capability text such as **Offline contact list and guides** and **English and Filipino**. Explain that connectivity for calls and sharing depends on the phone and service in the FAQ.

The simulator uses sample locations and no dialable numbers, asks for no location permission, and sends no messages. Sample choices will use stable IDs and a compact URL state so the same selection can be carried to either language, shared, and restored on reload. Keep the interactive sample separate from live directory search.

## Download and trust

Keep the existing version-specific release and download handler. Present the current v1.4.5 release, 113.89 MB, Android 7.0 or later, and release notes from the shared release configuration. The local APK size and digest match that configuration. At release QA, check the hosted asset and APK signature alongside the displayed metadata. Put optional checksum information in an expandable verification section and keep the installation steps and Play Protect guidance visible. Preserve download counting, feedback safeguards, source attribution, and signed-out admin behavior.

## Technology and workflow

Continue with the existing Next.js App Router, React, TypeScript, Tailwind-backed CSS, local Poppins, Vercel, GitHub Releases, and Firebase Admin. Use server-rendered content around small React components for the simulator and the screenshot tour. Use optimized images and native disclosure controls for the FAQ. Preserve the English and Filipino URLs. Plan locale persistence via a preference plus the current locale URL, with an explicit choice taking priority. Keep directory filters, simulator choices, and showcase selection where users expect continuity across languages.

| Phase | Deliverables and verification | Proposed commit message |
| --- | --- | --- |
| 0 · Discovery | Live Edge review, app and website assessment, plan, design system, and asset inventory. | `docs: plan RescueNet website redesign` |
| 1 · Landing and brand | Design tokens, original hero art, homepage hierarchy, responsive header, primary download and hotline paths. Review desktop and small mobile in Edge. | `feat: redesign the RescueNet landing page` |
| 2 · Product experience | Bilingual practice flow remains planned. A keyboard-accessible tour of actual Android Home and Action Plan screenshots is implemented with touch-friendly controls and localized copy. | `feat: add RescueNet scenario demo and app preview` |
| 3 · Download and content | Bilingual project story and seven FAQs are implemented. Privacy, tutorial presentation, social metadata, and full release content remain planned. | `feat: expand RescueNet release and help content` |
| 4 · Release QA | Browser and device matrix, reduced motion, keyboard navigation, loading behavior, APK artifact checks, and regression checks for existing public and admin flows. | `test: verify the RescueNet website release experience` |

During implementation, keep the local preview open in Microsoft Edge for live review. For every phase, review the rendered page, run lint, type checking, and production build, resolve issues, then update [PROGRESS.md](PROGRESS.md). Test from 320 to 1920 px, including short landscape screens, tablet and navigation breakpoints, zoom, and long Filipino labels. Verify keyboard focus, tap targets, contrast, responsive image loading, and the hotline table’s own scrolling. Use a preview deployment for release checks before any production changes.
