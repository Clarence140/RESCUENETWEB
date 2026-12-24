import Image from "next/image";
import Link from "next/link";
import { FileCheck } from "./file-check";
import { Icon } from "./icons";
import { sitePath, translator, type Language } from "./language";
import { androidRelease, latestBuild, available, displayReleaseDate } from "./release";
import releases from "./android-builds.json";
import s from "./install.module.css";

export function InstallPage({ language }: { language: Language }) {
  const t = translator(language);
  const steps = [
    [t("Save the APK", "I-save ang APK"), t("Once available, use the download button on this page. An APK is the file Android uses to install an app. Wait for the download to finish.", "Kapag available na, pindutin ang download button sa pahinang ito. Ang APK ang file na ginagamit ng Android para mag-install ng app. Hintaying matapos ang download."), "Downloads", "RescueNet…apk", "download"],
    [t("Check before opening", "Suriin muna ang file"), t("Once the APK is available, use the checker on this page. If the file and version match your download, open the APK in Files → Downloads.", "Kapag available na ang APK, gamitin ang checker dito. Kung tugma ang file at bersyon, buksan ang APK sa Files → Downloads."), "SHA-256", t("Match", "Tugma"), "shield"],
    [t("Allow this source", "Payagan ang pinagmulan"), t("If prompted, open Settings. Allow installs only for the app you used to open this file, then go back. Never bypass a security block.", "Kung hihingin, buksan ang Settings. Payagan lang ang app na ginamit sa pagbukas ng APK, saka bumalik. Huwag pilitin kung na-block ng security."), "Settings", "Allow from this source", "list"],
    [t("Install and open", "I-install at buksan"), t("Tap Install or Update, then Open. Turn off the install permission you enabled. Choose your language and area in RescueNet.", "Pindutin ang Install o Update, saka Open. I-off ulit ang pahintulot sa pag-install na binuksan mo. Piliin ang wika at lugar mo sa RescueNet."), "RescueNet", "Install → Open", "pin"],
  ] as const;
  return (
    <div className={"container interior " + s.page}>
      <header className={s.hero}>
        <div>
          <p className={s.tag}>Android {latestBuild.minimumAndroid}+ · APK</p>
          <h1>{t("Download RescueNet", "I-download ang RescueNet")}</h1>
          <p><b>v{latestBuild.version}</b> · {available ? t("Available now", "Available na") : t("Coming soon", "Malapit na")}</p>
          {androidRelease && <form action="/api/download" method="post">
            <button className="button button-primary"><Icon name="download" />{t("Download", "I-download ang")} v{androidRelease.version} · {(androidRelease.bytes / 1_000_000).toFixed(2)} MB</button>
          </form>}
          <nav><a href="#verify">{androidRelease ? t("Check APK", "Suriin ang APK") : t("APK verification", "Pagsusuri ng APK")}</a><a href="#install">{t("How to install", "Paano i-install")}</a><a href="#release-notes">{t("What’s new", "Ano ang bago")}</a></nav>
        </div>
        <Image src="/install.webp" alt="" width={680} height={453} unoptimized loading="eager" />
      </header>
      <nav className="tutorial-links" aria-label={t("Video tutorials", "Mga video tutorial")}>
        <Link className="text-link" href={sitePath(language, "/tutorials/installation")}>{t("Watch installation", "Panoorin ang pag-install")} · 1:16</Link>
        <Link className="text-link" href={sitePath(language, "/tutorials/sha-256")}>{t("Watch SHA-256 verification", "Panoorin ang pagsusuri ng SHA-256")} · 1:21</Link>
      </nav>
      <div className={s.split}>
        {androidRelease ? <FileCheck language={language} /> : <section id="verify" className={s.check}><h2>{t("APK verification", "Pagsusuri ng APK")}</h2><p>{t("The download and SHA-256 checker will be available when the signed APK is published.", "Kapag nailabas na ang signed APK, puwede mo na itong i-download at suriin gamit ang SHA-256 checker.")}</p></section>}
        <section className={s.info} aria-labelledby="trust">
          <h2 id="trust">{t("Before you install", "Bago mag-install")}</h2>
          <p>{t("This app comes from GitHub, outside Google Play. Only install files from sources you trust. Stop if Android warns that the app may be harmful.", "Mula sa GitHub ang app, sa labas ng Google Play. Mag-install lang mula sa pinagkakatiwalaang source. Huwag ituloy kung may babala na mapanganib ang app.")}</p>
          <details><summary>{t("Why does the app ask for access?", "Bakit humihingi ng pahintulot?")}</summary>
            <p>{t("Location helps suggest an area or prepare a location to share. You can choose an area manually. The microphone records your own alarm message. You can use a built-in sound instead.", "Ginagamit ang lokasyon para magmungkahi ng lugar o ihanda ang lokasyong ibabahagi mo. Puwede kang pumili ng lugar nang mano-mano. Para sa sariling recording ng alarm ang mikropono. Puwede ring gamitin ang tunog na nasa app.")}</p>
          </details>
          {androidRelease && <details><summary>{t("Check manually on a computer", "Manual na pagsusuri sa computer")}</summary>
            <p>{t("Open a terminal in Downloads. Replace FILE.apk with your file name, then compare all 64 characters with the matching version below.", "Buksan ang terminal sa Downloads. Palitan ang FILE.apk ng pangalan ng file mo. Ihambing ang lahat ng 64 na character sa tamang bersyon sa ibaba.")}</p>
            <code>Windows PowerShell · Get-FileHash &quot;FILE.apk&quot; -Algorithm SHA256</code>
            <code>macOS · shasum -a 256 &quot;FILE.apk&quot;</code>
            <code>Linux · sha256sum &quot;FILE.apk&quot;</code>
          </details>}
          {androidRelease && <details><summary>{t("File fingerprints and developer signature", "Mga fingerprint at pirma ng developer")}</summary>
            {releases.builds.map(build => <code key={build.version}>v{build.version} · SHA-256<br />{build.sha256}</code>)}
            <code>Android ID · com.rescuenetmobile</code>
            <code>{t("Signing certificate", "Sertipiko ng lumagda")} · SHA-256<br />{releases.certificate}</code>
            <p>{t("The checker compares file hashes only. The certificate identifies the signing key.", "Hash ng file lang ang ikinukumpara ng checker. Ang sertipiko ang pagkakakilanlan ng signing key.")}</p>
          </details>}
          <details><summary>{t("Installation didn’t work?", "Hindi ma-install?")}</summary>
            <p>{t("Check free space and Android version. For updates, keep your existing app and data. If the signature differs or security blocks installation, stop and ask for help.", "Tingnan ang libreng storage at bersyon ng Android. Sa pag-update, huwag burahin ang app at data mo. Kung iba ang pirma o na-block ang pag-install, huminto at humingi ng tulong.")}</p>
            <Link href={sitePath(language, "/feedback")}>{t("Ask the developer", "Magtanong sa developer")}</Link>
          </details>
          <a href="https://support.google.com/android/answer/9457058">{t("Android installation help", "Gabay ng Android")}</a>
        </section>
      </div>
      <section id="install" className={s.steps}>
        <h2>{t("Install in four steps", "Apat na hakbang sa pag-install")}</h2>
        <p>{t("These are examples. The wording can vary by phone and Android version.", "Mga halimbawa lang ito. Maaaring iba ang nakasulat sa phone mo depende sa bersyon ng Android.")}</p>
        <ol>{steps.map(([title, body, bar, action, icon], i) => <li key={title}>
          <div className={s.picture} aria-hidden="true"><div><Icon name={icon} size={24} /><b>{bar}</b><span>{action}</span></div></div>
          <h3>{i + 1}. {title}</h3><p>{body}</p>
        </li>)}</ol>
        <p>{t("Android 7 uses a general Unknown sources switch. If you enabled it, turn it off immediately after installing.", "Sa Android 7, para sa lahat ng app ang Unknown sources. Kung binuksan mo ito, i-off agad pagkatapos mag-install.")}</p>
        <Link href={sitePath(language, "/how-it-works#walkthrough")}>{t("See how to use the app", "Tingnan kung paano gamitin ang app")} →</Link>
      </section>
      <section id="release-notes" className={s.notes}>
        <h2>{t("What’s new in", "Ano ang bago sa")} v{latestBuild.version}</h2>
        {available && <p>{t("Release date", "Petsa ng paglabas")} · {displayReleaseDate(latestBuild.date, language)}</p>}
        <p>{latestBuild.notes[language].join(" ")}</p>
        <Link href={sitePath(language, "/updates")}>{t("Version history", "Mga nakaraang bersyon")} →</Link>
      </section>
      <div id="feedback" className="download-feedback">
        <Link href={sitePath(language, "/feedback")} className="text-link">
          {t("Give feedback about RescueNet", "Magbigay ng feedback tungkol sa RescueNet")}
        </Link>
      </div>
    </div>
  );
}
