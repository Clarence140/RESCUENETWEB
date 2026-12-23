import Link from "next/link";
import { Icon } from "./icons";
import { sitePath, translator, type Language } from "./language";

export function Steps({ language }: { language: Language }) {
  const t = translator(language);
  const steps = [
    { icon: "pin", title: t("Choose your location", "Piliin ang lugar mo"), text: t("Turn on GPS to detect your city. If a list slides up, choose your district. You can also select a location manually.", "I-on ang GPS para matukoy ang lungsod. Kung may lumabas na listahan, piliin ang distrito mo. Puwede ring pumili ng lugar nang manual.") },
    { icon: "list", title: t("Select a service", "Pumili ng serbisyo"), text: t("Choose the kind of help you need, such as fire, rescue, or medical emergency.", "Piliin ang tulong na kailangan mo, gaya ng sunog, rescue, o medical emergency.") },
    { icon: "phone", title: t("Review the contact", "Tingnan ang contact"), text: t("Check the number and service coverage before opening your phone app to place the call.", "Tingnan ang numero at ang sakop ng serbisyo bago tumawag.") },
  ] as const;
  return (
    <ol className="step-grid">
      {steps.map(({ icon, title, text }, index) => (
        <li key={title} className="card step-card">
          <div className="step-top"><span className="icon-box"><Icon name={icon} /></span><span className="step-number" aria-hidden="true">0{index + 1}</span></div>
          <h3>{title}</h3><p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

export function EmergencyStrip({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <aside className="emergency-strip" aria-label={t("Immediate emergencies", "Agarang tulong")}>
      <span className="icon-box"><Icon name="phone" /></span>
      <div><strong>{t("Looking for a local responder?", "Kailangan mo ba ng tulong sa lugar mo?")}</strong><p>{t("Check the service and location before using a listed number.", "Tingnan muna ang serbisyo at lugar na sakop bago tumawag.")}</p></div>
      <Link className="emergency-call" prefetch={false} href={sitePath(language, "/hotline-sources")}>{t("Find local hotlines", "Maghanap ng lokal na hotline")} <Icon name="arrow" size={17} /></Link>
    </aside>
  );
}

export function PageHeading({ title, description }: { title: string; description: string }) {
  return <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>;
}

export function SourcesLink({ language }: { language: Language }) {
  return <Link prefetch={false} href={sitePath(language, "/hotline-sources")} className="text-link">{translator(language)("Explore Hotline Sources", "Tingnan ang mga hotline")} <Icon name="arrow" size={17} /></Link>;
}
