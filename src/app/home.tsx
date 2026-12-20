import Image from "next/image";
import Link from "next/link";
import { Steps } from "./content";
import screenshot from "./home-assets/android-home.webp";
import neighborhood from "./home-assets/barangay.webp";
import styles from "./home.module.css";
import { Icon } from "./icons";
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
    </>
  );
}
