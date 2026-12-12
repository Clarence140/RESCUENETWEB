import Image from "next/image";
import Link from "next/link";
import rescueNetLogo from "./rescuenet-logo.png";
import { EmergencyStrip, PageHeading, SourcesLink, Steps } from "./content";
import { Icon } from "./icons";
import { displayReleaseDate, release } from "./release";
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
          <p className="hero-description">{t("RescueNet is an independent Android app for finding emergency hotlines and safety guides in supported areas of Luzon.", "Ang RescueNet ay isang independent na Android app para sa mga emergency hotline at gabay sa kaligtasan sa mga sakop na lugar sa Luzon.")}</p>
          <div className="hero-actions">
            <Link href={sitePath(language, "/download")} className="button button-primary"><Icon name="download" size={19} /> {release ? t("Get RescueNet", "Kunin ang RescueNet") : t("View Android release", "Tingnan ang Android release")}</Link>
            <Link href={sitePath(language, "/hotline-sources")} className="button button-secondary">{t("Hotline Sources", "Mga Hotline")} <Icon name="arrow" size={17} /></Link>
          </div>
          {!release && <p className="release-note"><Icon name="clock" size={16} /> {t("Android download pending release approval.", "Hinihintay pa ang approval para sa Android download.")}</p>}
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

export function Updates({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className="container interior">
      <PageHeading title={t("Release updates", "Mga update sa release")} description={t("Follow the official Android release and read the release notes as they become available.", "Tingnan dito ang mga update sa opisyal na Android release at ang release notes kapag available na.")} />
      <section className="card download-card update-card">
        <span className="icon-box"><Icon name="clock" /></span>
        {release?.notes?.length ? <>
          <h2>RescueNet {release.version}</h2>
          <time dateTime={release.date}>{displayReleaseDate(release.date, language)}</time>
          <ul className="install-list">{release.notes.map((note) => <li key={note}>{note}</li>)}</ul>
        </> : <><h2>{t("No release notes yet", "Wala pang release notes")}</h2><p>{t("Approved release notes will appear here when they’re available.", "Dito lalabas ang release notes kapag aprubado na.")}</p></>}
        <Link href={sitePath(language, "/download")} className="text-link">{t("Check Android availability", "Tingnan kung available na sa Android")} <Icon name="arrow" size={17} /></Link>
      </section>
    </div>
  );
}

export function Download({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <div className="container interior">
      <PageHeading title={t("Download RescueNet", "I-download ang RescueNet")} description={t("Get the Android app for emergency contact information and safety guides in supported areas of Luzon.", "Kunin ang Android app para sa mga emergency contact at gabay sa kaligtasan sa mga sakop na lugar sa Luzon.")} />
      <div className="download-grid">
        <section className="card download-card">
          <span className="icon-box"><Icon name="download" /></span>
          <h2>{t("RescueNet for Android", "RescueNet para sa Android")}</h2>
          {release ? <>
            <dl className="release-details">
              <dt>{t("Version", "Version")}</dt><dd>{release.version}</dd>
              <dt>{t("Release date", "Petsa ng release")}</dt><dd><time dateTime={release.date}>{displayReleaseDate(release.date, language)}</time></dd>
              <dt>{t("File size", "Laki ng file")}</dt><dd>{release.fileSize}</dd>
              <dt>{t("Supported devices", "Mga suportadong device")}</dt><dd>{release.devices}</dd>
              {release.sha256 && <><dt>SHA-256</dt><dd><code>{release.sha256}</code></dd></>}
            </dl>
            <a className="button button-primary" href={release.url} download><Icon name="download" /> {t("Download APK", "I-download ang APK")}</a>
          </> : <>
            <p>{t("The Android download will be available after release approval.", "Mada-download ang Android app kapag aprubado na ang release.")}</p>
            
          </>}
          <Link href={sitePath(language, "/updates")} className="text-link">{t("View release updates", "Tingnan ang mga update sa release")} <Icon name="arrow" size={17} /></Link>
        </section>
        <section className="card detail-card">
          <span className="icon-box"><Icon name="shield" /></span>
          <h2>{t("Installing the app", "Paano i-install ang app")}</h2>
          <ol className="install-list">
            <li>{t("Once the release is available, check the device requirements and download the APK from this page.", "Kapag available na ang release, tingnan ang mga kailangan sa device at i-download ang APK sa page na ito.")}</li>
            <li>{t("Open the downloaded file and follow Android’s installation prompts.", "Buksan ang na-download na file at sundin ang mga tagubilin sa screen.")}</li>
            <li>{t("Launch RescueNet, choose a language, review the first-run information, and select your area.", "Buksan ang RescueNet, pumili ng wika, basahin ang impormasyon sa unang pagbukas, at piliin ang lugar mo.")}</li>
          </ol>
        </section>
      </div>
      <div className="notice"><Icon name="book" /><div><h2>{t("Looking for hotline references?", "Naghahanap ng mga hotline?")}</h2><p>{t("See the published sources for emergency contacts and their service coverage.", "Tingnan ang mga source ng emergency contact at ang mga lugar na sakop ng serbisyo nila.")}</p><SourcesLink language={language} /></div></div>
    </div>
  );
}
