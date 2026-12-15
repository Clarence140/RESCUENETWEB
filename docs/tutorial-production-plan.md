# RescueNet tutorial production plan

Produce the Android app tutorial first. Start the website tutorial after Clarence confirms the Android recording, narration, and timing are complete. The landing page has a 16:9 placeholder for the app video.

## Android recording

1. Use a clean Android Emulator device profile with the approved RescueNet APK. Rehearse installation, first launch, and the entire walkthrough before recording. Confirm the actual screen labels and navigation on that APK. Keep the phone UI upright if the app uses portrait, centered on a landscape **1920 × 1080, 30 fps** OBS canvas.
2. In OBS, capture only the emulator window with **Window Capture**. Crop out borders and toolbar controls where practical. Use a plain, replaceable background beside the phone. Record a short test clip to check readability, smooth playback, and cropping before recording the full tutorial. Disable microphone and notifications that could appear in the capture.
3. If the emulator is too slow or renders a screen incorrectly, switch to a clean physical Android phone using Android Studio device mirroring. Clarence connects the phone, enables USB debugging, and approves the trust prompt on the phone. Capture the mirrored window in OBS using the same landscape layout. Use demo locations and avoid personal accounts, incoming notifications, actual emergency calls, and sending location messages. [Android Emulator](https://developer.android.com/studio/run/emulator) · [Android device mirroring](https://developer.android.com/studio/run/device.html) · [OBS Window Capture](https://obsproject.com/kb/window-capture-sources)

### Record in this order

These are recording beats, not final timestamps. Pause briefly after each navigation, and leave enough still time to read key labels or play the narration. Split any beat into separate lines when it shows multiple screens.

| Screen or action | Narration to prepare |
| --- | --- |
| Android launcher and first app opening | “Buksan natin ang RescueNet sa unang pagkakataon.” |
| Splash and language selection | “Sa unang bukas, piliin ang wikang gusto mong gamitin. Filipino ang pipiliin natin para sa tutorial na ito.” |
| Legal overview and welcome steps | “Basahin ang mga dokumento at ang mga kasunduan bago magpatuloy.” |
| Home and location setup | “Dito sa Home, makikita ang kasalukuyang lugar at mga gabay. Pumili tayo ng rehiyon at lungsod o munisipalidad. Kung kailangan, piliin din ang distrito.” |
| Emergency concern and action plan | “Piliin ang sitwasyon para makita ang mga hakbang na puwedeng sundin habang naghihintay ng tulong.” |
| Hotline directory and a contact card | “Piliin ang serbisyong kailangan mo. Bago tumawag, tingnan ang pangalan ng contact at kung sakop nito ang lugar mo.” Show the call action in context and stop before placing a call. |
| Tools | “Sa Tools, makikita ang mga dagdag na gamit, gaya ng alarm at Share Location.” Explain each screen actually shown. Show the alarm stop control and the location-share preview if opened. |
| Prepare and emergency guides | “Sa Prepare, puwede mong tingnan ang mga gabay at checklist para makapaghanda.” |
| FAQ | “Sa FAQ, hanapin ang tanong mo at buksan ang sagot.” |
| Settings | “Sa Settings, puwede mong palitan ang wika at ayusin ang saved places at accessibility options.” Explain each options screen actually shown. |
| Closing on Home | “Iyan ang unang paggamit ng RescueNet. Siguraduhing tama ang lugar at serbisyo bago gamitin ang contact.” |

## Narration and timing

1. Write one short, conversational Filipino line for every screen change or important action in the final shot list. Read the final signed build’s labels before committing to exact wording. Use neutral Filipino, a calm delivery, and natural pauses.
2. Audition a male Filipino TTS voice such as Azure Speech’s `fil-PH-AngeloNeural`. Generate a short WAV per screen or action once a TTS service is available. Check pronunciation of the app name, UI labels, acronyms, and place names before rendering the rest. [Microsoft’s supported Speech voices](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support)
3. Mark the actual timestamp when a screen becomes readable and when the next action starts in the OBS footage. Set each line’s timing to those measured cues. Shorten a line or re-record a longer hold if it overruns its shot. Review the exports together at normal speed for cut-off lines and audio that gets ahead of the screen.
4. Hand off the clean landscape video, one synced narration WAV from video time zero, an SRT, and a shot cue sheet with start time, end time, on-screen action, and final text. Keep the raw capture separate so Clarence can edit the side background.

## Website tutorial after Android sign-off

Record the public website in a clean browser session. Start on the landing page, then show how to switch language, find the APK and installation guide, browse hotline sources, and open the public Feedback page. Explain each page shown, sync the Filipino narration against the website recording, and export it as a separate video, WAV, SRT, and cue sheet. Keep admin pages, private data, and internal URLs out of the recording and script.
