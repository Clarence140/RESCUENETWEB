# RescueNet website asset inventory

| Asset | Status | Plan |
| --- | --- | --- |
| Existing responder emblem | Present in `src/app/rescuenet-logo.png` | Reuse the approved asset where its detail is legible. Keep its colors and proportions. |
| Shield app icon and favicon | Present in `src/app/icon.png` | Use it in the header and favicon. Prepare smaller derivatives if needed and verify at 16 and 32 px. |
| Website brand mark | New transparent SVG at `src/app/rescuenet-mark.svg` | Header and footer wordmark mark: a red location pin with a white medical cross. No background tile or outer container. Keep the app icon and favicon unchanged. |
| Poppins | Present in `src/app/fonts/` | Continue using the app’s local font family. |
| Existing emulator footage | Reviewed captures available from the Android tutorial | Extract or recapture launch/Home, location picker, contact results, guide, Panic Alarm, and Share Location. Capture in English and Filipino where supported, with sample locales and no personal data. |
| Android tutorial | Existing MP4 and Filipino SRT located in the prior tutorial export | Prepare a compressed web rendition, poster, and WebVTT captions. Delay video loading until interaction or close to view. |
| Website tutorial | Existing MP4 and Filipino SRT located in the prior tutorial export | Use as a supplementary guide if surfaced. Review visible UI labels against the redesign first. |
| Original hero illustration | In use | [Optimized barangay WebP](src/app/home-assets/barangay.webp), 195 KB. Built-in ImageGen. The Android screenshot and UI copy render separately. |
| Original feature and scenario artwork | Planned | Generate complementary illustrations for preparing at home, a roadside stop, and family coordination where they clarify the story. Use transparent crops if they integrate better with the layout. |
| Android device presentation | In use | [Filipino Android home screen](src/app/home-assets/android-home.webp), 45 KB, in the hero and [interactive tour](src/app/app-tour.tsx). [Action-plan screen](src/app/home-assets/action-plan.jpg), 10 KB at 640 × 360, copied from the user-provided Android tutorial preview. Both are labeled as actual app screens and the tour includes localized alt text and explanations. |
| Social preview | Planned | Compose a bilingual or locale-specific 1200 × 630 image using the real screen and RescueNet branding. Check text and crop at share-card size. |

Keep generation notes and selected asset variants with this inventory as production progresses. Validate source fidelity, image weight, transparent edges, compression, visual consistency, and alt text. The practice flow will use live HTML controls and copy.

### Hero illustration prompt

> Original editorial illustration, a calm everyday Philippine barangay street viewed from a low three-quarter angle, for RescueNet's emergency-reference Android app homepage. Portrait 4:5 composition. In the lower two thirds, quiet modest concrete houses with terracotta corrugated roofs, a low cream wall, a small orderly neighborhood road leading into the background, potted tropical foliage with one banana tree, understated utility lines, distant mountains. Contemporary architectural magazine illustration, refined screen-printed gouache on warm ivory paper, crisp large forms, lightly textured shadows, desaturated slate navy, warm sand and restrained red accents. Keep the top third light cream and mostly open; place visual interest near left and right edges to frame a real phone that will be overlaid in the center in HTML. No people needed, no disaster depiction, no vehicles, no symbols or logos, no text, letters or numbers, no phone, no interface, no borders. Understated premium civic mood. Image extends to the canvas edges.
