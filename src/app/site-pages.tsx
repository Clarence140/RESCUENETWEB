import news from "./community.module.css";
import Image from "next/image";
import { GuideLinks, Walkthrough, Preparedness } from "./guides";
import guides from "./guides.module.css";
import { Responders } from "./responders";
import Link from "next/link";
import styles from "./home.module.css";
import { EmergencyStrip, PageHeading, SourcesLink, Steps } from "./content";
import { Icon } from "./icons";
import releases from "./android-builds.json";
import { androidRelease, latestBuild, available, displayReleaseDate } from "./release";
import { sitePath, translator, type Language } from "./language";
import { Directory } from "./hotline-sources/directory";
import snapshot from "./hotline-sources/snapshot.json";

export function Home({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className={styles.home}>
      <section className={styles.scene} aria-labelledby="hero-title">
        <div className="container">
          <p className={styles.kicker}><Icon name="pin" size={16} /> {t("Emergency guide for Luzon", "Gabay sa emergency sa Luzon")}</p>
          <h1 id="hero-title">{t("Find the right", "Hanapin ang tamang")} <span>{t("emergency contact.", "emergency contact.")}</span></h1>
          <p className={styles.intro}>{t("Look up local hotlines or get safety guides on your phone with RescueNet, an independent Android app.", "Maghanap ng lokal na hotline at gabay sa kaligtasan gamit ang RescueNet, isang independent na Android app.")}</p>
          <div className={styles.actions}>
            <Link href={sitePath(language, "/hotline-sources")} className="button button-primary"><Icon name="phone" size={18} />{t("Find hotlines", "Mga hotline")}</Link>
            <Link href={sitePath(language, "/download")} className="button button-secondary"><Icon name="download" size={18} />{t("Get the app", "Kunin ang app")}</Link>
          </div>
          <Responders language={language} />
        </div>
      </section>
      <div className="container"><EmergencyStrip language={language} /><GuideLinks language={language} /></div>
      <section className="container content-section" aria-labelledby="home-flow">
        <div className="section-heading">
          <div><h2 id="home-flow">{t("How it works", "Paano gamitin")}</h2><p>{t("Find contacts based on your area and the service you need.", "Maghanap ng contact ayon sa lugar mo at sa serbisyong kailangan mo.")}</p></div>
          <Link href={sitePath(language, "/how-it-works")} className="text-link">{t("See the app guide", "Tingnan ang gabay sa app")} <Icon name="arrow" size={17} /></Link>
        </div>
        <Steps language={language} />
      </section>
      <div className="container">
        <Walkthrough language={language} />
        <Preparedness language={language} />
      </div>
      <section className="container coverage" aria-labelledby="coverage-title">
        <div className="coverage-panel">
          <span className="icon-box"><Icon name="book" /></span>
          <div><h2 id="coverage-title">{t("Coverage and sources", "Sakop at mga source")}</h2><p>{t("RescueNet covers supported locations across eight Luzon regions. Available contacts vary by place and service.", "May mga contact ang RescueNet sa walong rehiyon ng Luzon. Depende sa lugar at serbisyo kung anong mga numero ang available.")}</p></div>
          <SourcesLink language={language} />
        </div>
      </section>
    </div>
  );
}

export function HowItWorks({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className="container interior">
      <PageHeading title={t("How it works", "Paano gamitin")} description={t("Choose your area, select a service, and review the contact card in RescueNet.", "Piliin ang lugar at serbisyong kailangan mo, tapos tingnan ang contact sa RescueNet.")} />
      <GuideLinks language={language} />
      <Walkthrough language={language} />
      <section className={`details-grid ${guides.guides}`} aria-labelledby="using-rescuenet">
        <h2 id="using-rescuenet">{t("Using RescueNet", "Paggamit ng RescueNet")}</h2>
        <article className="card detail-card"><Image className={guides.guideArt} src="/responders/rescuer.webp" width={76} height={136} unoptimized alt="" /><span className="icon-box"><Icon name="pin" /></span><h3>{t("Location and Nearby District", "Lokasyon at kalapit na distrito")}</h3><p>{t("With permission, RescueNet can suggest a supported place from your device location. You can change it manually. If a district is needed, choose it yourself. When Nearby District appears, expand it to see contacts in nearby districts and check their coverage.", "Kung papayag ka, puwedeng magmungkahi ang RescueNet ng lugar gamit ang lokasyon ng device mo. Puwede mo itong palitan. Pumili ng distrito kung kailangan. Kapag lumabas ang Nearby District, buksan ito para makita ang mga contact sa kalapit na distrito at ang mga lugar na sakop nila.")}</p></article>
        <article className="card detail-card"><Image className={guides.guideArt} src="/responders/aap-roadside.webp" width={76} height={136} unoptimized alt="" /><span className="icon-box"><Icon name="road" /></span><h3>{t("Roadside emergency", "Emergency sa kalsada")}</h3><p>{t("Choose Public Road or Highway, or Toll Expressway when available. Then choose the situation to see the relevant contacts and safety guide. Check the road or operator on each card before calling.", "Piliin ang Public Road o Highway, o Toll Expressway kung available. Piliin ang sitwasyon para makita ang tamang contact at gabay sa kaligtasan. Tingnan muna ang kalsada o operator sa contact card bago tumawag.")}</p></article>
        <article className="card detail-card"><Image className={guides.guideArt} src="/responders/police.webp" width={76} height={136} unoptimized alt="" /><span className="icon-box"><Icon name="phone" /></span><h3>{t("Calls and location sharing", "Pagtawag at pag-share ng lokasyon")}</h3><p>{t("Opening a contact card’s call action takes you to the phone app. Place the call yourself and wait for an answer. Calls depend on your phone and network. In Tools, Share Location lets you choose where and with whom to share your location.", "Kapag pinindot mo ang call button sa contact card, bubukas ang phone app. Ikaw ang tatawag at maghihintay ng sagot. Depende ang tawag sa phone at signal mo. Sa Tools, gamitin ang Share Location para piliin kung saan at kanino mo ipapadala ang lokasyon mo.")}</p></article>
        <article className="card detail-card"><Image className={guides.guideArt} src="/responders/medic.webp" width={76} height={136} unoptimized alt="" /><span className="icon-box"><Icon name="sound" /></span><h3>{t("Panic Alarm", "Panic Alarm")}</h3><p>{t("The alarm repeats a sound to get the attention of people nearby. Choose Sound 1, Sound 2, or Sound 3. You can also record up to 10 seconds or import an MP3, M4A, or WAV up to 15 seconds and 5 MB. Your custom sound stays on the phone. The alarm never calls or messages responders.", "Umuulit ang tunog ng alarm para mapansin ka ng mga taong malapit sa iyo. Pumili ng Sound 1, Sound 2, o Sound 3. Puwede ka ring mag-record nang hanggang 10 segundo o gumamit ng MP3, M4A, o WAV na hanggang 15 segundo at 5 MB. Sa phone mo lang naka-save ang sarili mong tunog. Walang awtomatikong tawag o message sa responders.")}</p></article>
      </section>
      <Preparedness language={language} />
      <div className="notice"><Icon name="shield" /><div><h2>{t("Independent emergency reference", "Independent na gabay sa emergency")}</h2><p>{t("RescueNet provides contacts and safety guides. It cannot dispatch responders, monitor your emergency, or confirm that a call or message was received.", "May mga contact at gabay sa kaligtasan ang RescueNet. Direkta kang makikipag-ugnayan sa responder para humingi ng tulong at malaman kung natanggap ang tawag o message mo.")}</p><SourcesLink language={language} /></div></div>
      <EmergencyStrip language={language} />
    </div>
  );
}

export function HotlineSources({ language }: { language: Language }) {
  const t = translator(language);
  const regions = new Set(snapshot.records.map(record => record.region)).size;
  const services = new Set(snapshot.records.map(record => record.service)).size;
  return (
    <div className="container interior">
      <header className={news.banner}>
        <div className={news.copy}>
          <p className={news.label}><Icon name="pin" size={16} /> Luzon · {regions} {t("regions", "rehiyon")} · {services} {t("services", "serbisyo")}</p>
          <h1>{t("Hotline Sources", "Mga Hotline")}</h1>
          <p>{t("Find published emergency contacts in Luzon by location or service.", "Maghanap ng emergency contact sa Luzon ayon sa lugar o serbisyo.")}</p>
        </div>
        <div className={news.team} aria-hidden="true">
          {["firefighter", "medic", "rescuer", "police", "aap-roadside"].map(role =>
            <Image key={role} src={"/responders/" + role + ".webp"} width={90} height={180} alt="" unoptimized />
          )}
        </div>
      </header>
      <aside className={"hotline-source-note " + news.note} aria-labelledby="source-period">
        <div className="hotline-note-heading">
          <Icon name="book" size={19} />
          <h2 id="source-period">{t("About these sources", "Tungkol sa mga source")}</h2>
        </div>
        <div className="hotline-note-copy">
          <p>{t("We checked public online sources for 2025–2026 without placing calls. Each listing shows when we checked the link and the source date if available.", "Sinuri namin ang mga pampublikong source online para sa 2025–2026. Makikita sa bawat listing kung kailan namin sinuri ang link at kung kailan ito na-publish, kung may petsa. Online lang ang pag-check ng mga numero.")}</p>
          
          <p>{t("Some locations and services have no confirmed contact.", "May mga lugar at serbisyong wala pang kumpirmadong numero.")}</p>
        </div>
      </aside>
      <details className={news.help}>
        <summary>{t("How to narrow your search", "Paano paliitin ang listahan")}</summary>
        <p>{t("Try a place and a service together, like “Manila fire”. For a specific city, choose its region and province if needed. On a phone, tap Filters to see these options.", "Subukan ang lugar at serbisyo nang sabay, gaya ng “Manila sunog”. Para sa isang lungsod, piliin ang rehiyon at probinsya kung kailangan. Sa phone, pindutin ang Mga filter para makita ang mga pagpipilian.")}</p>
        <Link className="text-link" href={sitePath(language, "/how-it-works#walkthrough")}>{t("See the app walkthrough", "Silipin ang app")} <Icon name="arrow" size={16} /></Link>
      </details>
      <Directory language={language} areas={snapshot.areas} records={snapshot.records} />
    </div>
  );
}

function ReleaseChanges({ language }: { language: Language }) {
  return (
    <ul className="release-note-list">
      {latestBuild.notes[language].map((note) => <li key={note}>{note}</li>)}
    </ul>
  );
}

export function Updates({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className="container interior">
      <header className={news.issue}>
        <div className={news.copy}>
          <p className={news.label}>RescueNet · Android</p>
          <h1>{t("Release notes", "Mga update")}</h1>
          <p>{t("See what changed in each version of the app.", "Tingnan ang mga pagbabago sa bawat bersyon ng app.")}</p>
        </div>
        <Image src="/megaphone.webp" alt="" width={620} height={413} unoptimized />
      </header>
      <div className={news.columns}>
        <div className={news.timeline}>
          <article className="release-entry" aria-labelledby="release-version">
            <p className={news.label}>{available ? t("Latest release", "Pinakabagong bersyon") : t("Coming soon", "Malapit na")}</p>
            <header className="release-entry-heading">
              <h2 id="release-version">Version {latestBuild.version}</h2>
              <time dateTime={latestBuild.date}>{displayReleaseDate(latestBuild.date, language)}</time>
            </header>
            <p>{t(
              "RescueNet for Android provides emergency contacts and safety guides for all eight regions of Luzon. Available contacts vary by location and service.",
              "May mga emergency contact at gabay sa kaligtasan ang RescueNet para sa walong rehiyon ng Luzon. Depende sa lugar at serbisyo ang mga numerong available.",
            )}</p>
            <ReleaseChanges language={language} />
            <Link href={sitePath(language, "/download")} className="button button-primary"><Icon name="download" size={18} />{t("Download RescueNet", "I-download ang RescueNet")} v{androidRelease.version}</Link>
          </article>
          {releases.builds.slice(1).map(build => (
            <details key={build.version} className={news.previous} open={build.version === androidRelease.version}>
              <summary>
                <span>Version {build.version}</span>
                <time dateTime={build.date}>{displayReleaseDate(build.date, language)}</time>
              </summary>
              <p>{build.notes[language].join(" ")}</p>
            </details>
          ))}
        </div>
        <section className={news.about} aria-labelledby="project-coverage">
          <h2 id="project-coverage">{t("About RescueNet Philippines", "Tungkol sa RescueNet Philippines")}</h2>
          <p>{t(
            "Luzon is the first area covered. If feedback shows RescueNet is helping people, I may expand the directory to more parts of the Philippines as I find reliable sources.",
            "Luzon muna ang sakop ng RescueNet. Kung makita ko sa feedback na nakakatulong ang app, puwede ko itong palawakin sa ibang bahagi ng Pilipinas kapag may maaasahang sources na.",
          )}</p>
          <p>{t(
            "I look for updated hotline information every month. I maintain RescueNet on my own, so some changes take time to research and verify. Thank you for your patience.",
            "Buwan-buwan akong naghahanap ng bagong impormasyon tungkol sa mga hotline. Mag-isa kong inaasikaso ang RescueNet, kaya may mga update na mas matagal saliksikin at i-check. Salamat sa pag-unawa.",
          )}</p>
          <Link href={sitePath(language, "/feedback")} className="text-link">{t("Share your feedback", "Magbigay ng feedback")}</Link>
          <Link href={sitePath(language, "/hotline-sources")} className="text-link">{t("Explore the directory", "Tingnan ang mga hotline")} <Icon name="arrow" size={16} /></Link>
        </section>
      </div>
    </div>
  );
}

export { InstallPage as Download } from "./install-page";
