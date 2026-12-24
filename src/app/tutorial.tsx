import Link from "next/link";
import { sitePath, translator, type Language } from "./language";
import Player from "./tutorial-player";
import transcripts from "./tutorial-data/transcripts.json";
import s from "./tutorial.module.css";

const lessons = [
  {
    "slug": "installation",
    "title": [
      "Install RescueNet",
      "I-install ang RescueNet"
    ],
    "duration": "1:16",
    "description": [
      "Download the Android APK, check the file and open the app for the first time.",
      "I-download ang Android APK, suriin ang file at buksan ang app sa unang pagkakataon."
    ],
    "target": "/download",
    "action": [
      "Download the APK",
      "I-download ang APK"
    ],
    "chapters": [
      [0, "Before you install", "Bago mag-install"],
      [14.91, "Download the APK", "I-download ang APK"],
      [28.18, "Check the file", "Suriin ang file"],
      [42.8, "Android permissions", "Mga pahintulot sa Android"],
      [59.53, "Install or update", "Mag-install o mag-update"]
    ]
  },
  {
    "slug": "sha-256",
    "title": [
      "Check the APK with SHA-256",
      "Suriin ang APK gamit ang SHA-256"
    ],
    "duration": "1:21",
    "description": [
      "Compare your download with the published file. If the result doesn’t match, stop before installing.",
      "Ihambing ang na-download mo sa inilabas na file. Kung hindi tugma, huwag itong i-install."
    ],
    "target": "/download#verify",
    "action": [
      "Open the file checker",
      "Suriin ang APK"
    ],
    "chapters": [
      [0, "Why check the file?", "Bakit susuriin ang file?"],
      [13.92, "What SHA-256 tells you", "Ano ang SHA-256?"],
      [27.82, "Choose the APK", "Piliin ang APK"],
      [43, "Matching result", "Kapag tugma"],
      [55.92, "Mismatch or no result", "Kapag hindi tugma o walang resulta"]
    ]
  },
  {
    "slug": "walkthrough",
    "title": [
      "Use RescueNet",
      "Gamitin ang RescueNet"
    ],
    "duration": "8:00",
    "description": [
      "Follow real-life examples from choosing a district to opening the dialer. RescueNet is a directory and guide. It does not dispatch responders.",
      "Sundan ang mga halimbawa mula sa pagpili ng distrito hanggang sa pagbukas ng dialer. Direktoryo at gabay ang RescueNet. Hindi ito nagpapadala ng responder."
    ],
    "target": "/how-it-works#walkthrough",
    "action": [
      "Try the interactive guide",
      "Subukan ang interactive na gabay"
    ],
    "chapters": [
      [0, "First launch and language", "Unang paggamit at wika"],
      [39.83, "GPS and district selection", "GPS at pagpili ng distrito"],
      [98.72, "Hotlines and dialer", "Mga hotline at dialer"],
      [240, "Preparing for a call", "Paghahanda sa pagtawag"],
      [270.51, "Panic Alarm and recording", "Panic Alarm at pagrekord"],
      [333.01, "Sharing your location", "Pagbabahagi ng lokasyon"],
      [364.19, "Offline features", "Kapag walang internet"],
      [394.72, "FAQ, settings and feedback", "Mga tanong, setting at feedback"]
    ]
  }
] as const;

export default function Tutorial({ language, index }: { language: Language; index: number }) {
  const t = translator(language);
  const lesson = lessons[index];
  return (
    <article className={s.page}>
      <nav aria-label={t("Video tutorials", "Mga video tutorial")} className={s.switcher}>
        {lessons.map(({ slug, duration }, i) => (
          <Link key={slug} href={sitePath(language, "/tutorials/" + slug)} aria-current={i === index ? "page" : undefined}>
            <span>{[t("Install", "Pag-install"), "SHA-256", t("App tour", "Paggamit")][i]}</span>
            <small>{duration}</small>
          </Link>
        ))}
      </nav>
      <header className={s.intro}>
        <p>{t("Video tutorial", "Gabay sa video")} 0{index + 1} / 03</p>
        <h1>{t(lesson.title[0], lesson.title[1])}</h1>
        <div>{t(lesson.description[0], lesson.description[1])}</div>
      </header>
      <Player key={lesson.slug} slug={lesson.slug} language={language} title={t(lesson.title[0], lesson.title[1])}
        chapters={lesson.chapters.map(([time, en, fil]) => ({ time, label: t(en, fil) }))} />
      <div className={s.end}>
        <Link href={sitePath(language, lesson.target)} className="button button-primary">{t(lesson.action[0], lesson.action[1])}</Link>
        <details>
          <summary>{t("Read the Filipino transcript", "Basahin ang transcript sa Filipino")}</summary>
          <div lang="fil">{lesson.chapters.map(([time,,label], i) => (
            <section key={time}><h2>{label}</h2><p>{transcripts[lesson.slug][i]}</p></section>
          ))}</div>
        </details>
      </div>
    </article>
  );
}
