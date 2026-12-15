import Image from "next/image";
import Link from "next/link";
import rescueNetLogo from "./rescuenet-logo.png";
import { EmergencyStrip, PageHeading, SourcesLink, Steps } from "./content";
import { Icon } from "./icons";
import { androidRelease, displayReleaseDate } from "./release";
import { sitePath, translator, type Language } from "./language";
import { Directory } from "./hotline-sources/directory";
import snapshot from "./hotline-sources/snapshot.json";

export function Home({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <>
      <section className="container hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><Icon name="pin" size={15} /> {t("Emergency reference for Luzon", "Gabay sa emergency sa Luzon")}</p>
          <h1 id="hero-title">{t("Find the right", "Hanapin ang tamang")}<br className="hero-break" /> <span>{t("emergency contact.", "emergency contact.")}</span></h1>
          <p className="hero-description">{t("RescueNet Philippines is an independent Android app for emergency hotlines and safety guides. Its directory currently covers supported areas in Luzon.", "Ang RescueNet Philippines ay isang independent na Android app para sa mga emergency hotline at gabay sa kaligtasan. Sa ngayon, mga lugar sa Luzon muna ang sakop ng directory.")}</p>
          <div className="hero-actions">
            <Link href={sitePath(language, "/download")} className="button button-primary"><Icon name="download" size={19} /> {t("Get RescueNet", "Kunin ang RescueNet")}</Link>
            <Link href={sitePath(language, "/hotline-sources")} className="button button-secondary">{t("Hotline Sources", "Mga Hotline")} <Icon name="arrow" size={17} /></Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="orbit orbit-outer" /><span className="orbit orbit-inner" />
          <span className="art-plus art-plus-top">+</span><span className="art-plus art-plus-bottom">+</span>
          <span className="art-dot" />
          <Image className="hero-logo" src={rescueNetLogo} alt="" sizes="(max-width: 680px) 220px, 365px" preload />
        </div>
      </section>
      <div className="container"><EmergencyStrip language={language} /></div>
      <section className="container content-section" aria-labelledby="home-flow">
        <div className="section-heading">
          <div><h2 id="home-flow">{t("How it works", "Paano gamitin")}</h2><p>{t("Find contacts based on your area and the service you need.", "Maghanap ng contact ayon sa lugar mo at sa serbisyong kailangan mo.")}</p></div>
          <Link href={sitePath(language, "/how-it-works")} className="text-link">{t("See the app guide", "Tingnan ang gabay sa app")} <Icon name="arrow" size={17} /></Link>
        </div>
        <Steps language={language} />
      </section>
      <section className="container home-tutorial" aria-labelledby="home-tutorial-title">
        <div className="home-tutorial-media">
          <p>{t("Tutorial video coming soon", "Malapit nang mapanood ang tutorial")}</p>
        </div>
        <div className="home-tutorial-copy">
          <h2 id="home-tutorial-title">{t("RescueNet app tutorial", "Tutorial sa RescueNet app")}</h2>
          <p>{t(
            "Follow along from your first time opening the app. See how to choose your area, find the right hotline, and use the safety guides.",
            "Sundan ang tutorial mula sa unang pagbukas ng app. Alamin kung paano pumili ng lugar, hanapin ang tamang hotline, at gamitin ang mga gabay sa kaligtasan.",
          )}</p>
        </div>
      </section>
      <section className="container coverage" aria-labelledby="coverage-title">
        <div className="coverage-panel">
          <span className="icon-box"><Icon name="book" /></span>
          <div><h2 id="coverage-title">{t("Coverage and sources", "Sakop at mga source")}</h2><p>{t("RescueNet covers supported locations across eight Luzon regions. Available contacts vary by place and service.", "May mga contact ang RescueNet sa walong rehiyon ng Luzon. Depende sa lugar at serbisyo kung anong mga numero ang available.")}</p></div>
          <SourcesLink language={language} />
        </div>
      </section>
    </>
  );
}

export function HowItWorks({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className="container interior">
      <PageHeading title={t("How it works", "Paano gamitin")} description={t("Choose your area, select a service, and review the contact card in RescueNet.", "Piliin ang lugar at serbisyong kailangan mo, tapos tingnan ang contact sa RescueNet.")} />
      <Steps language={language} />
      <section className="details-grid" aria-labelledby="using-rescuenet">
        <h2 id="using-rescuenet">{t("Using RescueNet", "Paggamit ng RescueNet")}</h2>
        <article className="card detail-card"><span className="icon-box"><Icon name="pin" /></span><h3>{t("Location and Nearby District", "Lokasyon at kalapit na distrito")}</h3><p>{t("With permission, RescueNet can suggest a supported place from your device location. You can change it manually. If a district is needed, choose it yourself. When Nearby District appears, expand it to see contacts in nearby districts and check their coverage.", "Kung papayag ka, puwedeng magmungkahi ang RescueNet ng lugar gamit ang lokasyon ng device mo. Puwede mo itong palitan. Pumili ng distrito kung kailangan. Kapag lumabas ang Nearby District, buksan ito para makita ang mga contact sa kalapit na distrito at ang mga lugar na sakop nila.")}</p></article>
        <article className="card detail-card"><span className="icon-box"><Icon name="road" /></span><h3>{t("Roadside emergency", "Emergency sa kalsada")}</h3><p>{t("Choose Public Road or Highway, or Toll Expressway when available. Then choose the situation to see the relevant contacts and safety guide. Check the road or operator on each card before calling.", "Piliin ang Public Road o Highway, o Toll Expressway kung available. Piliin ang sitwasyon para makita ang tamang contact at gabay sa kaligtasan. Tingnan muna ang kalsada o operator sa contact card bago tumawag.")}</p></article>
        <article className="card detail-card"><span className="icon-box"><Icon name="phone" /></span><h3>{t("Calls and location sharing", "Pagtawag at pag-share ng lokasyon")}</h3><p>{t("Opening a contact card’s call action takes you to the phone app. Place the call yourself and wait for an answer. Calls depend on your phone and network. In Tools, Share Location lets you choose where and with whom to share your location.", "Kapag pinindot mo ang call button sa contact card, bubukas ang phone app. Ikaw ang tatawag at maghihintay ng sagot. Depende ang tawag sa phone at signal mo. Sa Tools, gamitin ang Share Location para piliin kung saan at kanino mo ipapadala ang lokasyon mo.")}</p></article>
        <article className="card detail-card"><span className="icon-box"><Icon name="sound" /></span><h3>{t("Panic Alarm", "Panic Alarm")}</h3><p>{t("The alarm repeats a sound to get the attention of people nearby. Choose Sound 1, Sound 2, or Sound 3. You can also record up to 10 seconds or import an MP3, M4A, or WAV up to 15 seconds and 5 MB. Your custom sound stays on the phone. The alarm never calls or messages responders.", "Umuulit ang tunog ng alarm para mapansin ka ng mga taong malapit sa iyo. Pumili ng Sound 1, Sound 2, o Sound 3. Puwede ka ring mag-record nang hanggang 10 segundo o gumamit ng MP3, M4A, o WAV na hanggang 15 segundo at 5 MB. Sa phone mo lang naka-save ang sarili mong tunog. Walang awtomatikong tawag o message sa responders.")}</p></article>
      </section>
      <div className="notice"><Icon name="shield" /><div><h2>{t("Independent emergency reference", "Independent na gabay sa emergency")}</h2><p>{t("RescueNet provides contacts and safety guides. It cannot dispatch responders, monitor your emergency, or confirm that a call or message was received.", "May mga contact at gabay sa kaligtasan ang RescueNet. Direkta kang makikipag-ugnayan sa responder para humingi ng tulong at malaman kung natanggap ang tawag o message mo.")}</p><SourcesLink language={language} /></div></div>
      <EmergencyStrip language={language} />
    </div>
  );
}

export function HotlineSources({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className="container interior">
      <header className="page-heading hotline-page-heading">
        <h1>{t("Hotline Sources", "Mga Hotline")}</h1>
        <p>{t("Find published emergency contacts in Luzon by location or service.", "Maghanap ng emergency contact sa Luzon ayon sa lugar o serbisyo.")}</p>
      </header>
      <aside className="hotline-source-note" aria-labelledby="source-period">
        <div className="hotline-note-heading">
          <Icon name="book" size={19} />
          <h2 id="source-period">{t("About these sources", "Tungkol sa mga source")}</h2>
        </div>
        <div className="hotline-note-copy">
          <p>{t("We checked public online sources for 2025–2026 without placing calls. Each listing shows when we checked the link and the source date if available.", "Sinuri namin ang mga pampublikong source online para sa 2025–2026. Makikita sa bawat listing kung kailan namin sinuri ang link at kung kailan ito na-publish, kung may petsa. Online lang ang pag-check ng mga numero.")}</p>
          
          <p>{t("Some locations and services have no confirmed contact.", "May mga lugar at serbisyong wala pang kumpirmadong numero.")}</p>
        </div>
      </aside>
      <Directory language={language} areas={snapshot.areas} records={snapshot.records} />
    </div>
  );
}

function ReleaseChanges({ language }: { language: Language }) {
  return (
    <ul className="release-note-list">
      {androidRelease.notes[language].map((note) => <li key={note}>{note}</li>)}
    </ul>
  );
}

export function Updates({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className="container interior release-page">
      <header className="page-heading"><h1>{t("Release notes", "Mga update")}</h1></header>
      <article className="release-entry" aria-labelledby="release-version">
        <header className="release-entry-heading">
          <h2 id="release-version">Version {androidRelease.version}</h2>
          <time dateTime={androidRelease.date}>{displayReleaseDate(androidRelease.date, language)}</time>
        </header>
        <p>{t(
          "RescueNet for Android provides emergency contacts and safety guides for all eight regions of Luzon. Available contacts vary by location and service.",
          "May mga emergency contact at gabay sa kaligtasan ang RescueNet para sa walong rehiyon ng Luzon. Depende sa lugar at serbisyo ang mga numerong available.",
        )}</p>
        <ReleaseChanges language={language} />
        <Link href={sitePath(language, "/download")} className="text-link">{t("Download RescueNet for Android", "I-download ang RescueNet para sa Android")}</Link>
      </article>
      <section className="release-install" aria-labelledby="project-coverage">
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
    </div>
  );
}

export function Download({ language }: { language: Language }) {
  const t = translator(language);
  const sizeInMegabytes = (androidRelease.bytes / 1_000_000).toFixed(2);
  return (
    <div className="container interior release-page">
      <header className="page-heading"><h1>{t("Download RescueNet", "I-download ang RescueNet")}</h1></header>
      <section className="card release-card" aria-labelledby="apk-title">
        <h2 id="apk-title">Android APK</h2>
        <dl className="release-details">
            <div><dt>Version</dt><dd>{androidRelease.version}</dd></div>
            <div><dt>{t("File size", "Laki ng file")}</dt><dd>{sizeInMegabytes} MB</dd></div>
            <div><dt>{t("Requires", "Kailangan")}</dt><dd>{t(`Android ${androidRelease.minimumAndroid} or later`, `Android ${androidRelease.minimumAndroid} pataas`)}</dd></div>
        </dl>
        <div className="release-actions">
          <form action="/api/download" method="post">
            <button className="button button-primary">{t("Download APK", "I-download ang APK")}</button>
          </form>
          <a href="#release-notes" className="text-link">{t("What’s new", "Ano ang bago")}</a>
        </div>
      </section>
      <section className="release-install" aria-labelledby="installation-title">
        <h2 id="installation-title">{t("How to install", "Paano i-install")}</h2>
        <ol className="install-list">
          <li>{t("Download the APK on your Android phone, then open it from Downloads.", "I-download ang APK sa Android phone mo, tapos buksan ito sa Downloads.")}</li>
          <li>{t("If Android asks for permission, tap Settings and enable Allow from this source for the app you used to open the APK.", "Kung humingi ng permission ang Android, i-tap ang Settings at i-on ang Allow from this source para sa app na ginamit mong buksan ang APK.")}</li>
          <li>{t("Tap Install. Open RescueNet and choose your language and area.", "I-tap ang Install. Buksan ang RescueNet at piliin ang wika at lugar mo.")}</li>
        </ol>
        <p>{t("This APK is signed by the RescueNet developer. Keep Google Play Protect on during installation.", "Signed ng developer ng RescueNet ang APK na ito. Panatilihing naka-on ang Google Play Protect habang nag-i-install.")}</p>
      </section>
      <section id="release-notes" className="card release-card download-release-notes" aria-labelledby="download-release-title">
        <header className="release-entry-heading">
          <h2 id="download-release-title">{t(`What’s new in v${androidRelease.version}`, `Ano ang bago sa v${androidRelease.version}`)}</h2>
          <time dateTime={androidRelease.date}>{displayReleaseDate(androidRelease.date, language)}</time>
        </header>
        <ReleaseChanges language={language} />
      </section>
      <div id="feedback" className="download-feedback">
        <Link href={sitePath(language, "/feedback")} className="text-link">
          {t("Give feedback about RescueNet", "Magbigay ng feedback tungkol sa RescueNet")}
        </Link>
      </div>
    </div>
  );
}
