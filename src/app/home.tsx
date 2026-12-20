import Image from "next/image";
import Link from "next/link";
import { Steps } from "./content";
import screenshot from "./home-assets/android-home.webp";
import neighborhood from "./home-assets/barangay.webp";
import styles from "./home.module.css";
import { Icon } from "./icons";
import { AppTour } from "./app-tour";
import { sitePath, translator, type Language } from "./language";
import { androidRelease } from "./release";

export function Home({ language }: { language: Language }) {
  const t = translator(language);
  const download = sitePath(language, "/download");
  const hotlines = sitePath(language, "/hotline-sources");
  const guide = sitePath(language, "/how-it-works");
  const downloadLabel = t("Download for Android", "I-download sa Android");
  const hotlineLabel = t("Find local hotlines", "Maghanap ng hotline");
  const features = [
    { icon: "book", title: t("Safety guides", "Mga gabay sa kaligtasan"), description: t("Read the guides in the app even when you’re offline.", "Basahin ang mga gabay sa app kahit walang internet.") },
    { icon: "sound", title: "Panic Alarm", description: t("Play a sound to get the attention of people nearby.", "Magpatunog ng alarm para mapansin ka ng mga taong malapit.") },
    { icon: "pin", title: t("Share Location", "Ibahagi ang lokasyon"), description: t("Share a map link with someone you trust using your chosen app.", "Magpadala ng map link sa taong pinagkakatiwalaan mo gamit ang napili mong app.") },
  ] as const;

  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.copy}>
            <p className={styles.kicker}><Icon name="shield" size={17} /> RescueNet Philippines</p>
            <h1 id="hero-title">
              {t("Find the right", "Hanapin ang tamang")}{" "}
              <span>{t("emergency contact.", "emergency contact.")}</span>
            </h1>
            <p className={styles.description}>
              {t(
                "Look up local hotlines by place and service. Keep emergency contacts and safety guides on your Android phone, even when you’re offline.",
                "Maghanap ng hotline ayon sa lugar at serbisyo. Makikita mo rin ang mga contact at gabay sa Android app kahit walang internet.",
              )}
            </p>
            <div className={styles.actions}>
              <Link href={download} className="button button-primary"><Icon name="download" size={18} /> {downloadLabel}</Link>
              <Link href={hotlines} className="button button-secondary">{hotlineLabel} <Icon name="arrow" size={17} /></Link>
            </div>
            <ul className={styles.capabilities}>
              <li><Icon name="pin" size={16} /> {t("Listings in 8 Luzon regions", "May hotline sa 8 rehiyon ng Luzon")}</li>
              <li><Icon name="book" size={16} /> {t("English and Filipino", "English at Filipino")}</li>
            </ul>
          </div>
          <figure className={styles.product}>
            <div className={styles.stage}>
              <Image src={neighborhood} alt="" fill sizes="(max-width: 560px) calc(100vw - 40px), (max-width: 819px) calc(100vw - 64px), (max-width: 1224px) 47vw, 540px" className={styles.scene} fetchPriority="high" />
              <div className={styles.device}>
                <Image
                  src={screenshot}
                  alt={t("RescueNet Android home screen in Filipino, with the example location Tuguegarao City and emergency service choices.", "Home screen ng RescueNet sa Android. Tuguegarao City ang halimbawang lugar at makikita ang mga pagpipilian sa emergency.")}
                  sizes="(max-width: 380px) 156px, (max-width: 819px) 220px, 225px"
                  preload
                />
              </div>
            </div>
            <figcaption>{t("Actual RescueNet screen on Android", "Aktuwal na screen ng RescueNet sa Android")}</figcaption>
          </figure>
        </div>
      </section>

      <section className={styles.about + " container"} aria-labelledby="what-is-rescuenet">
        <div className={styles.aboutCopy}>
          <p className={styles.sectionTag}><Icon name="shield" size={16} /> {t("What is RescueNet?", "Ano ang RescueNet?")}</p>
          <h2 id="what-is-rescuenet">{t("Local emergency information, in one place.", "Mga lokal na impormasyon sa emergency, nasa iisang lugar.")}</h2>
          <p>{t(
            "I made RescueNet to bring published local emergency contacts and safety guides together in an Android app. I maintain it independently. It is not an emergency dispatch service and cannot contact responders for you.",
            "Ginawa ko ang RescueNet para pagsama-samahin sa isang Android app ang mga nailathalang lokal na emergency contact at gabay sa kaligtasan. Ako lang ang nag-aasikaso rito. Hindi ito emergency dispatch service at hindi ito makikipag-ugnayan sa responder para sa iyo.",
          )}</p>
          <Link href={download} className="text-link">{t("Get the Android app", "Kunin ang Android app")} <Icon name="arrow" size={17} /></Link>
        </div>
        <ol className={styles.chatFlow} aria-label={t("How RescueNet guides you", "Paano ka ginagabayan ng RescueNet")}>
          <li className={styles.chatQuestion}>
            <span>{t("You", "Ikaw")}</span>
            <p>{t("Which emergency contact serves my area?", "Aling emergency contact ang para sa lugar ko?")}</p>
          </li>
          <li className={styles.chatAnswer}>
            <span>RescueNet</span>
            <p>{t("Choose your area and the kind of help you need.", "Piliin ang lugar mo at ang tulong na kailangan mo.")}</p>
          </li>
          <li className={styles.chatQuestion}>
            <span>{t("Before you call", "Bago tumawag")}</span>
            <p>{t("Check the contact and the area it serves.", "Tingnan ang contact at ang lugar na sakop nito.")}</p>
          </li>
        </ol>
      </section>

      <section className={`container ${styles.workflow}`} aria-labelledby="home-flow">
        <div className={styles.sectionLead}>
          <div>
            <h2 id="home-flow">{t("How RescueNet works", "Paano gamitin ang RescueNet")}</h2>
            <p>{t("Find a contact based on where you are and what kind of help you need.", "Hanapin ang contact ayon sa lugar mo at sa tulong na kailangan mo.")}</p>
          </div>
          <Link href={guide} className="text-link">{t("Read the app guide", "Basahin ang gabay sa app")} <Icon name="arrow" size={17} /></Link>
        </div>
        <Steps language={language} />
      </section>

      <section className={styles.tools} aria-labelledby="home-tutorial-title">
        <div className={`container ${styles.toolsInner}`}>
          <div>
            <h2 id="home-tutorial-title">{t("More ways to use RescueNet", "Iba pang gamit ng RescueNet")}</h2>
            <p>{t("Open Tools in the Android app to find these features.", "Buksan ang Tools sa Android app para makita ang mga ito.")}</p>
            <Link href={guide} className="text-link">{t("Explore the app features", "Tingnan ang mga feature ng app")} <Icon name="arrow" size={17} /></Link>
          </div>
          <ul className={styles.featureList}>
            {features.map(({ icon, title, description }) => (
              <li key={icon}>
                <Icon name={icon} size={22} />
                <div><h3>{title}</h3><p>{description}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AppTour language={language} />

      <div className={`container ${styles.nextSteps}`}>
        <section aria-labelledby="coverage-title">
          <h2 id="coverage-title">{t("Check your area", "Tingnan ang lugar mo")}</h2>
          <p>{t("Browse published contacts and sources across eight Luzon regions. Available numbers vary by area and service.", "Tingnan ang mga hotline at source sa walong rehiyon ng Luzon. Depende sa lugar at serbisyo kung anong numero ang available.")}</p>
          <Link href={hotlines} className="text-link">{hotlineLabel} <Icon name="arrow" size={17} /></Link>
        </section>
        <section aria-labelledby="ready-title">
          <h2 id="ready-title">{t("Get RescueNet", "Kunin ang RescueNet")}</h2>
          <p>{t("Find the official APK and installation guide on the download page.", "Nasa download page ang official APK at gabay sa pag-install.")}</p>
          <p className={styles.release}>{t("Version", "Bersyon")} {androidRelease.version} · Android {androidRelease.minimumAndroid} {t("or later", "pataas")}</p>
          <Link href={download} className="button button-primary"><Icon name="download" size={18} /> {downloadLabel}</Link>
        </section>
      </div>

      <section className={styles.faq + " container"} id="faq" aria-labelledby="faq-title">
        <div className={styles.faqHeading}>
          <p className={styles.sectionTag}><Icon name="book" size={16} /> {t("Need to know more?", "May gusto ka pang malaman?")}</p>
          <h2 id="faq-title">{t("Frequently asked questions", "Mga madalas itanong")}</h2>
          <p>{t("Straight answers about coverage, calls, location, and the app.", "Diretsong sagot tungkol sa coverage, pagtawag, lokasyon, at app.")}</p>
        </div>
        <div className={styles.faqList}>
          <details className={styles.faqItem}>
            <summary>{t("What does RescueNet do?", "Para saan ang RescueNet?")}</summary>
            <p>{t("RescueNet helps you find published emergency contacts and safety guides for supported areas. Choose an area and service, then review the contact and its coverage.", "Tinutulungan ka ng RescueNet na maghanap ng nailathalang emergency contact at gabay sa kaligtasan sa mga suportadong lugar. Piliin ang lugar at serbisyo, tapos tingnan ang contact at sakop nito.")}</p>
          </details>
          <details className={styles.faqItem}>
            <summary>{t("Does RescueNet call or dispatch responders for me?", "Awtomatiko bang tatawag o magpapadala ng responder ang RescueNet?")}</summary>
            <p>{t("No. RescueNet does not place calls, send messages, or dispatch responders. You choose when to call or share your location using your phone and the app you select.", "Hindi. Hindi tumatawag, nagpapadala ng message, o nagdi-dispatch ng responder ang RescueNet. Ikaw ang magpapasya kung kailan tatawag o magbabahagi ng lokasyon gamit ang phone at app na pipiliin mo.")}</p>
          </details>
          <details className={styles.faqItem}>
            <summary>{t("Can I use the app without internet?", "Magagamit ko ba ang app kahit walang internet?")}</summary>
            <p>{t("After installation, the contact directory and safety guides can be viewed offline. Calls, maps, and location sharing may need mobile service or an internet connection.", "Pagkatapos i-install, puwedeng tingnan offline ang contact directory at mga gabay sa kaligtasan. Maaaring kailanganin ng mobile service o internet ang tawag, mapa, at pag-share ng lokasyon.")}</p>
          </details>
          <details className={styles.faqItem}>
            <summary>{t("Which places are covered?", "Anong mga lugar ang sakop?")}</summary>
            <p>{t("The directory has published contacts across supported locations in eight Luzon regions. Available services and contacts vary by place. Check the Hotline Sources page for the listed coverage and references.", "May nailathalang contact sa mga suportadong lugar sa walong rehiyon ng Luzon. Nag-iiba ang mga available na serbisyo at contact depende sa lugar. Tingnan ang Mga Hotline para sa saklaw at mga reference.")}</p>
          </details>
          <details className={styles.faqItem}>
            <summary>{t("Does Share Location send my location automatically?", "Awtomatikong ipinapadala ba ng Share Location ang lokasyon ko?")}</summary>
            <p>{t("No. You start the share action and choose the app and recipient. RescueNet does not continuously track or automatically send your location.", "Hindi. Ikaw ang magsisimula ng pag-share at pipili ng app at tatanggap. Hindi tuloy-tuloy na sinusubaybayan o awtomatikong ipinapadala ng RescueNet ang lokasyon mo.")}</p>
          </details>
          <details className={styles.faqItem}>
            <summary>{t("What does Panic Alarm do?", "Para saan ang Panic Alarm?")}</summary>
            <p>{t("It plays a repeating sound to attract attention from people nearby. It does not call or message anyone. Use it responsibly so others can recognize a real request for help.", "Nagpapatugtog ito ng paulit-ulit na tunog para mapansin ng mga tao sa paligid. Hindi ito tumatawag o nagme-message kaninuman. Gamitin ito nang responsable para makilala ng iba ang totoong paghingi ng tulong.")}</p>
          </details>
          <details className={styles.faqItem}>
            <summary>{t("How do I download RescueNet?", "Paano ko mada-download ang RescueNet?")}</summary>
            <p>{t("Open the Download page on your Android phone and follow the installation steps. The current release requires Android 7.0 or later.", "Buksan ang Download page sa Android phone mo at sundin ang mga hakbang sa pag-install. Kailangan ng kasalukuyang release ang Android 7.0 pataas.")}</p>
          </details>
        </div>
        <Link href={download} className="button button-primary">{t("Download for Android", "I-download sa Android")} <Icon name="arrow" size={17} /></Link>
      </section>
    </>
  );
}
