import { sample, placeName, regionName, type Selection } from "./tour-places";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { translator, type Language } from "./language";
import s from "./gps.module.css";

type Props = {
  language: Language;
  location: Selection | null;
  choose: (location: Selection) => void;
  manual: () => void;
};

export function GpsDemo({ language, location, choose, manual }: Props) {
  const t = translator(language);
  const [phase, setPhase] = useState<"home" | "search" | "pick">("home");
  const start = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const searching = phase === "search";
  const picking = phase === "pick";

  useEffect(() => {
    if (searching) {
      const timer = window.setTimeout(() => setPhase("pick"), 1450);
      return () => window.clearTimeout(timer);
    }
    if (picking && start.current === document.activeElement) {
      sheet.current?.focus();
    }
  }, [searching, picking]);

  function close() {
    setPhase("home");
    start.current?.focus();
  }

  const district = location?.locality === sample.locality ? Number(location.district.split(" ")[1]) : null;
  const label = t("District", "Distrito");
  return (
    <div className={s.phone} onKeyDown={e => {
      if (e.key === "Escape" && phase !== "home") close();
    }}>
      <Image src="/walkthrough/home.webp" alt="" width={540} height={1072} unoptimized />
      <div className={s.panel}>
        <div className={s.card}>
          <small>{t("Current location", "Kasalukuyang lokasyon")}</small>
          <div role="status">
            {searching ? <strong>{t("Detecting your location…", "Hinahanap ang lokasyon…")}</strong>
              : location ? <><strong>{placeName(location, language === "fil")}</strong><span>{regionName(location.region)}</span></>
              : <strong>{t("Location is off", "Naka-off ang lokasyon")}</strong>}
          </div>
          <div className={s.actions}>
            <button ref={start} type="button" tabIndex={picking ? -1 : 0}
              aria-expanded={picking} aria-controls="demo-districts"
              onClick={() => setPhase(searching ? "home" : "search")}>
              {searching ? <span className={s.spinner} /> : <Icon name="pin" size={16} />}
              {searching ? t("Cancel", "Kanselahin") : location ? t("Refresh", "I-refresh") : t("Turn On", "I-on")}
            </button>
            {!searching && <button type="button" tabIndex={picking ? -1 : 0} onClick={manual}>{t("Change", "Palitan")}</button>}
          </div>
        </div>
      </div>
      <div id="demo-districts" hidden={!picking} className={s.overlay}>
        <div className={s.sheet} ref={sheet} role="group" tabIndex={-1} aria-labelledby="district-title" aria-describedby="district-note">
          <button className={s.close} type="button" onClick={close} aria-label={t("Close", "Isara")}>×</button>
          <h3 id="district-title">{t("Select your legislative district", "Piliin ang iyong distrito")}</h3>
          <p id="district-note">{t("We detected Quezon City, NCR. Which district are you in?", "Quezon City, NCR ang natukoy. Saang distrito ka naroon?")}</p>
          {[1,2,3,4,5,6].map(n => (
            <button type="button" className={s.option} key={n} onClick={() => { choose({ ...sample, district: "District " + n }); close(); }}>
              <Icon name="pin" size={16} />{label} {n}
              {district === n && <span>{t("Selected", "Napili")}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
