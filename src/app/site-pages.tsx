import { tourAreas } from "./tour-data";
import news from "./community.module.css";
import Image from "next/image";
import { GuideLinks, Walkthrough, Preparedness } from "./guides";
import guides from "./guides.module.css";
import { Responders } from "./responders";
import Link from "next/link";
import styles from "./home.module.css";
import { PageHeading, SourcesLink } from "./content";
import { Icon } from "./icons";
import archive from "./version-archive.json";
import { latestBuild, available, displayReleaseDate } from "./release";
import { sitePath, translator, type Language } from "./language";
import { Directory } from "./hotline-sources/directory";
import snapshot from "./hotline-sources/snapshot.json";

export function Home({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className={styles.home}>
      <section className={styles.scene} aria-labelledby="hero-title">
        <div className="container">
          <p className={styles.kicker}>{t("Emergency guide for Luzon", "Gabay sa emergency sa Luzon")}</p>
          <h1 id="hero-title">{t("Find the right", "Hanapin ang tamang")} <span>{t("emergency contact.", "emergency contact.")}</span></h1>
          <p className={styles.intro}>{t("Look up local hotlines or get safety guides on your phone with RescueNet, an independent Android app.", "Maghanap ng lokal na hotline at gabay sa kaligtasan gamit ang RescueNet, isang independent na Android app.")}</p>
          <div className={styles.actions}>
            <Link prefetch={false} href={sitePath(language, "/hotline-sources")} className="button button-primary"><Icon name="phone" size={18} />{t("Find hotlines", "Mga hotline")}</Link>
            <Link href={sitePath(language, "/download")} className="button button-secondary">{t("Get the app", "Kunin ang app")}</Link>
          </div>
          <Responders language={language} />
        </div>
      </section>
      <nav className={"container " + styles.shortcuts} aria-label={t("Explore RescueNet", "Tuklasin ang RescueNet")}>
        <Link href={sitePath(language, "/how-it-works#walkthrough")}>
          <strong>{t("Explore the app", "Silipin ang app")} <span aria-hidden="true">→</span></strong>
          {t("Try finding a hotline and explore the safety tools.", "Subukang maghanap ng hotline at tingnan ang mga gabay.")}
        </Link>
        <Link href={sitePath(language, "/how-it-works#go-bag")}>
          <strong>{t("Pack your go bag", "Ihanda ang go bag mo")} <span aria-hidden="true">→</span></strong>
          {t("Read today’s tip and pick up your checklist.", "Basahin ang tip ngayon at balikan ang checklist mo.")}
        </Link>
      </nav>
      <p className={styles.scope}>{t("Coverage varies across Luzon’s eight regions. Check the service area before calling.", "Iba-iba ang sakop sa walong rehiyon ng Luzon. Tingnan ang lugar na sakop bago tumawag.")}</p>
    </div>
  );
}

export function HowItWorks({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className="container interior">
      <PageHeading title={t("How it works", "Paano gamitin")} description={t("Choose your area, select a service, and review the contact card in RescueNet.", "Piliin ang lugar at serbisyong kailangan mo, tapos tingnan ang contact sa RescueNet.")} />
      <Link className="text-link" href={sitePath(language, "/tutorials/walkthrough")}>{t("Watch the app walkthrough", "Panoorin ang paggamit ng app")} · 8 min →</Link>
      <GuideLinks language={language} />
      <Walkthrough language={language} areas={tourAreas} />
      <section className={`details-grid ${guides.guides}`} aria-labelledby="using-rescuenet">
        <h2 id="using-rescuenet">{t("Using RescueNet", "Paggamit ng RescueNet")}</h2>
        <article className="card detail-card"><h3>{t("Location and Nearby District", "Lokasyon at kalapit na distrito")}</h3><p>{t("With permission, RescueNet can suggest a supported place from your device location. You can change it manually. If a district is needed, choose it yourself. When Nearby District appears, expand it to see contacts in nearby districts and check their coverage.", "Kung papayag ka, puwedeng magmungkahi ang RescueNet ng lugar gamit ang lokasyon ng device mo. Puwede mo itong palitan. Pumili ng distrito kung kailangan. Kapag lumabas ang Nearby District, buksan ito para makita ang mga contact sa kalapit na distrito at ang mga lugar na sakop nila.")}</p></article>
        <article className="card detail-card"><h3>{t("Roadside emergency", "Emergency sa kalsada")}</h3><p>{t("Choose Public Road or Highway, or Toll Expressway when available. Then choose the situation to see the relevant contacts and safety guide. Check the road or operator on each card before calling.", "Piliin ang Public Road o Highway, o Toll Expressway kung available. Piliin ang sitwasyon para makita ang tamang contact at gabay sa kaligtasan. Tingnan muna ang kalsada o operator sa contact card bago tumawag.")}</p></article>
        <article className="card detail-card"><h3>{t("Calls and location sharing", "Pagtawag at pag-share ng lokasyon")}</h3><p>{t("Opening a contact card’s call action takes you to the phone app. Place the call yourself and wait for an answer. Calls depend on your phone and network. In Tools, Share Location lets you choose where and with whom to share your location.", "Kapag pinindot mo ang call button sa contact card, bubukas ang phone app. Ikaw ang tatawag at maghihintay ng sagot. Depende ang tawag sa phone at signal mo. Sa Tools, gamitin ang Share Location para piliin kung saan at kanino mo ipapadala ang lokasyon mo.")}</p></article>
        <article className="card detail-card"><h3>{t("Panic Alarm", "Panic Alarm")}</h3><p>{t("The alarm repeats a sound to get the attention of people nearby. Choose Sound 1, Sound 2, or Sound 3. You can also record up to 8 seconds or import an MP3, M4A, or WAV up to 15 seconds and 5 MB. Your custom sound stays on the phone. The alarm never calls or messages responders.", "Umuulit ang tunog ng alarm para mapansin ka ng mga taong malapit sa iyo. Pumili ng Sound 1, Sound 2, o Sound 3. Puwede ka ring mag-record nang hanggang 8 segundo o gumamit ng MP3, M4A, o WAV na hanggang 15 segundo at 5 MB. Sa phone mo lang naka-save ang sarili mong tunog. Walang awtomatikong tawag o message sa responders.")}</p></article>
      </section>
      <Preparedness language={language} />
      <div className="notice"><Icon name="shield" /><div><h2>{t("Independent emergency reference", "Independent na gabay sa emergency")}</h2><p>{t("RescueNet provides contacts and safety guides. It cannot dispatch responders, monitor your emergency, or confirm that a call or message was received.", "May mga contact at gabay sa kaligtasan ang RescueNet. Direkta kang makikipag-ugnayan sa responder para humingi ng tulong at malaman kung natanggap ang tawag o message mo.")}</p><SourcesLink language={language} /></div></div>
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
        <div className={news.landscape} aria-hidden="true" />
      </header>
      <aside className={"hotline-source-note " + news.note} aria-labelledby="source-period">
        <div className="hotline-note-heading">
          <Icon name="book" size={19} />
          <h2 id="source-period">{t("About these sources", "Tungkol sa mga source")}</h2>
        </div>
        <div className="hotline-note-copy">
          <p>{t("RescueNet groups phone numbers by location and service using public sources researched in 2025–2026. We are independent of the listed organizations and have not placed test calls. Contact details and availability can change.", "Pinangkat ng RescueNet ang mga numero ayon sa lugar at serbisyo batay sa mga pampublikong sangguniang sinaliksik noong 2025–2026. Wala kaming ugnayan sa mga nakalistang organisasyon at hindi namin sinubukang tawagan ang mga numero. Maaaring magbago ang mga numero at oras ng serbisyo.")}</p>
          <p><strong>{t("In immediate danger, call 911 first.", "Kung may agarang panganib, tumawag muna sa 911.")}</strong>{" "}{t("If a line goes unanswered, try another appropriate contact for your area. Check each listing for its source and review date.", "Kung walang sumagot, subukan ang ibang angkop na numero sa lugar mo. Makikita sa bawat entry ang sanggunian at petsa ng pagsusuri.")}</p>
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

function ReleaseChanges({ language, notes }: { language: Language; notes: string[] }) {
  return (
    <>
      <h3 className={news.whats}>{translator(language)("What’s new", "Ano ang bago")}</h3>
      <ul className={news.notes}>
        {notes.map(note => <li key={note}>{note}</li>)}
      </ul>
    </>
  );
}

export function Updates({ language }: { language: Language }) {
  const t = translator(language);
  const months = new Intl.DateTimeFormat(language === "fil" ? "fil-PH" : "en-PH", { month: "long", year: "numeric" });
  return (
    <div className="container interior">
      <header className={news.issue}>
        <div className={news.copy}>
          <p className={news.label}>RescueNet · Android</p>
          <h1>{t("Version history", "Mga bersyon")}</h1>
          <p>{t("From two cities to eight regions of Luzon. See how the hotline directory and safety tools have changed.", "Mula sa dalawang lungsod hanggang sa walong rehiyon ng Luzon. Balikan ang mga pagbabago sa mga hotline at gabay sa kaligtasan.")}</p>
        </div>
        <Image src="/megaphone.webp" alt="" width={620} height={413} unoptimized />
      </header>
      <div className={news.columns}>
        <div className={news.timeline}>
          <article className={news.feature}>
            <div className={news.row}>
              <h2>RescueNet v{latestBuild.version}</h2>
              <span className={news.badge}>{available ? t("Latest release", "Pinakabago") : t("Coming soon", "Malapit na")}</span>
            </div>
            {available && <time dateTime={latestBuild.date}>{displayReleaseDate(latestBuild.date, language)}</time>}
            <p className={news.subtitle}>{latestBuild.title[language]}</p>
            <ReleaseChanges language={language} notes={latestBuild.notes[language]} />
            <Link href={sitePath(language, "/download")} className="button button-primary">{t("Installation guide", "Gabay sa pag-install")} <Icon name="arrow" size={16} /></Link>
          </article>
          <h2 className={news.earlier}>{t("Earlier versions", "Mga naunang bersyon")}</h2>
          <p className={news.context}>{t("Months refer to build or development records. Public release dates may differ.", "Ang mga buwan ay batay sa mga tala ng build o development. Maaaring iba ang petsa ng paglabas sa publiko.")}</p>
          {archive.map(build => (
            <details key={build.version} className={news.previous} open={build.version === "1.3.1"}>
              <summary>
                <span className={news.row}>
                  <strong>v{build.version}</strong>
                  <span>{months.format(new Date(2026, build.month - 1, 1))}</span>
                </span>
                <span className={news.subtitle}>{build.title[language]}</span>
                {build.version === "1.3.1" && <span className={news.tag}>{t("Previous public release", "Naunang pampublikong bersyon")}</span>}
                {build.version === "1.2.0" && <span className={news.tag}>{t("Development milestone", "Yugto ng development")}</span>}
              </summary>
              <ReleaseChanges language={language} notes={build.notes[language]} />
            </details>
          ))}
        </div>
        <aside className={news.side}>
          <section className={news.chart}>
            <h2>{t("Location coverage", "Mga sakop na lugar")}</h2>
            <p>{t("Cities and municipalities you can select in each version.", "Bilang ng mga lungsod at bayang mapipili sa bawat bersyon.")}</p>
            <ol>
              {[latestBuild, ...archive].map(build => (
                <li key={build.version}>
                  <span>v{build.version}</span>
                  <span className={news.track} aria-hidden="true"><span style={{width: (100 * build.places / latestBuild.places) + "%"}} /></span>
                  <strong>{build.places}</strong>
                </li>
              ))}
            </ol>
            <Link prefetch={false} href={sitePath(language, "/hotline-sources")} className="text-link">{t("Explore the directory", "Tingnan ang mga hotline")} <Icon name="arrow" size={16} /></Link>
          </section>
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
          </section>
        </aside>
      </div>
    </div>
  );
}

export { InstallPage as Download } from "./install-page";
