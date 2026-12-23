"use client";

import { Assistance, ManualPicker } from "./assistance";
import { sample, type Area, type Selection } from "./tour-places";
import { GpsDemo } from "./gps-demo";
import Image from "next/image";
import { useEffect, useState } from "react";
import { translator, type Language } from "./language";
import s from "./guides.module.css";

type Props = { language: Language };
export function GuideLinks({ language }: Props) {
  const t = translator(language);
  return (
    <nav className={s.jump} aria-label={t("On this page", "Sa pahinang ito")}>
      <a href="#walkthrough">{t("Explore the app", "Silipin ang app")} ↓</a>
      <a href="#go-bag">{t("Daily tip & checklist", "Tip at checklist")} ↓</a>
    </nav>
  );
}

const prc = "https://redcross.org.ph/2024/10/22/phil-red-cross-readies-for-tropical-cyclone-kristine/";
const kit = "https://www.redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html";
const key = "rescuenet.go-bag.v1";
const supplies = [
  ["water", "Drinking water", "Inuming tubig"],
  ["food", "Ready-to-eat food", "Pagkaing handa nang kainin"],
  ["light", "Flashlight and spare batteries", "Flashlight at ekstrang baterya"],
  ["radio", "Portable radio and whistle", "Maliit na radyo at pito"],
  ["aid", "First aid kit and personal medicines", "First aid kit at mga gamot mo"],
  ["hygiene", "Clean clothes and hygiene supplies", "Malinis na damit at gamit sa kalinisan"],
  ["power", "Phone charger and power bank", "Charger at power bank"],
  ["papers", "Document copies and contact numbers", "Kopya ng mga dokumento at listahan ng numero"],
];

export function Walkthrough({ language, areas }: Props & { areas: Area[] }) {
  const t = translator(language);
  const [step, select] = useState(0);
  const [location, choose] = useState<Selection | null>(null);
  const manual = () => select(1);
  const pages = [
    ["home", "rescuer", t("Try GPS detection", "Subukan ang GPS"), t("Tap Turn On in the phone preview. In the app, allow location access. When the city is detected, choose your district if prompted. Use Change for manual selection.", "Pindutin ang I-on sa demo. Sa app, payagan ang paggamit ng lokasyon. Kapag natukoy ang lungsod, piliin ang distrito kung hihingin. Pindutin ang Palitan para pumili nang manual.")],
    ["area", "police", t("Choose a location manually", "Pumili ng lugar nang manual"), t("Search for a city or town, or browse by region and province. Choose a district if prompted. Confirm the location to choose an emergency service.", "Hanapin ang lungsod o bayan, o pumili ayon sa rehiyon at probinsya. Piliin ang distrito kung hihingin. Kumpirmahin ang lugar para makapili ng serbisyo.")],
    ["contact", "firefighter", t("Find emergency assistance", "Maghanap ng tulong"), t("Choose a service on the phone. For Rescue or Roadside, answer the follow-up questions. Continue to see sample contacts for your area. The demo cannot dial.", "Pumili ng serbisyo sa telepono. Kapag Rescue o Sa kalsada ang pinili, sagutin ang mga tanong. Magpatuloy para makita ang mga halimbawa ng contact sa lugar mo. Hindi makakatawag sa demo.")],
    ["tools", "aap-roadside", t("Explore the guides", "Buksan ang mga gabay"), t("In Tools, open Quick Guides (Mga Mabilis na Gabay in this preview). Choose Prepare for Responders (Maghanda para sa mga Responder) to see what information to have ready.", "Sa Tools, mag-scroll sa Mga Mabilis na Gabay para sa lugar mo. Piliin ang Maghanda para sa mga Responder para makita ang mga detalyeng ihahanda.")],
    ["prepare", "medic", t("Prepare the details", "Ihanda ang detalye"), t("Review the prompts for your location, what happened, people affected and nearby hazards. This list does not send a report.", "Tingnan ang mga tanong tungkol sa lokasyon, nangyari, mga apektado at panganib sa paligid. Walang ipinapadalang ulat ang listahan.")],
  ];
  const [screen, character, title, description] = pages[step];
  return (
    <section className={s.tour} id="walkthrough" aria-labelledby="tour-title">
      <div className={s.copy}>
        <p className={s.label}>{t("Interactive tour", "Subukan ang app")}</p>
        <h2 id="tour-title">{t("Take a look inside RescueNet", "Silipin ang RescueNet")}</h2>
        <p className={s.note}>{t("Try the buttons on the phone. Simulate GPS in Quezon City or pick another area. Your real location stays private.", "Subukan ang mga button sa telepono. Subukan ang GPS sa Quezon City o pumili ng ibang lugar. Hindi ginagamit ang tunay mong lokasyon.")}</p>
        <div className={s.steps}>
          {pages.map(([id, , name], i) => (
            <button key={id} type="button" aria-pressed={i === step} onClick={() => select(i)}>
              <span>{i + 1}</span><b>{name}</b>
            </button>
          ))}
        </div>
      </div>
      <div className={s.scene}>
        {step === 0 ? <GpsDemo language={language} location={location} choose={choose} manual={manual} />
          : step === 1 ? <ManualPicker language={language} areas={areas} confirm={place => { choose(place); select(2); }} />
          : step === 2 ? <Assistance language={language} selection={location ?? sample} manual={manual} sample={!location} />
          : <>
              <Image className={s.phone} src={"/walkthrough/" + screen + ".webp"} alt={title} width={540} height={1072} unoptimized />
              <Image key={character} className={s.person} src={"/responders/" + character + ".webp"} alt="" width={150} height={300} unoptimized />
              </>}
      </div>
      <div className={s.instructions}>
        <div aria-live="polite" aria-atomic="true"><h3>{step + 1}. {title}</h3><p>{description}</p></div>
        <div className={s.nav}>
          <button type="button" className="button button-secondary" disabled={!step} onClick={() => select(step - 1)}>{t("Back", "Bumalik")}</button>
          <button type="button" className="button button-primary" onClick={() => { if (step === pages.length - 1) choose(null); select(step === 0 && location ? 2 : (step + 1) % pages.length); }}>{step === pages.length - 1 ? t("Start again", "Ulitin") : step === 0 && location ? t("Choose service →", "Pumili ng serbisyo →") : t("Next →", "Susunod →")}</button>
        </div>
      </div>
    </section>
  );
}

function readProgress() {
  const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
  return supplies.map(([id]) => id).filter(id => Array.isArray(saved) && saved.includes(id));
}

export function Preparedness({ language }: Props) {
  const t = translator(language);
  const [checked, setChecked] = useState<string[]>([]);
  const [storage, setStorage] = useState<"loading" | "local" | "memory">("loading");
  const [day, setDay] = useState<number | null>(null);
  useEffect(() => {
    function load() {
      try {
        setChecked(readProgress());
        setStorage("local");
      } catch { setStorage("memory"); }
    }
    function tick() {
      // The Philippines uses UTC+8 year-round.
      setDay(Math.floor((Date.now() + 8 * 3600000) / 86400000));
    }
    load();
    tick();
    const timer = window.setInterval(tick, 60000);
    function sync(e: StorageEvent) { if (e.key === key || e.key === null) load(); }
    window.addEventListener("storage", sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", sync);
    };
  }, []);
  function toggle(id: string) {
    const next = checked.includes(id) ? checked.filter(item => item !== id) : [...checked, id];
    setChecked(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setStorage("local");
    } catch { setStorage("memory"); }
  }
  const tips = [
    t("Test your flashlight and pack spare batteries that fit.", "Subukan ang flashlight at magbaon ng ekstrang bateryang kasya rito."),
    t("Write down emergency contacts so you can find them even when your phone is out of power.", "Isulat ang mga numerong pang-emergency para mabasa kahit ubos ang baterya ng phone."),
    t("Check the dates on food in your bag and replace expired items.", "Tingnan ang petsa sa mga pagkain sa bag at palitan ang mga expired na."),
    t("Pack copies of essential documents where you can easily find them.", "Ilagay ang mga kopya ng mahahalagang dokumento sa madaling hanapin na bahagi ng bag."),
    t("Try your portable radio on battery power before you pack it.", "Subukang paandarin ang maliit na radyo gamit ang baterya bago ito ilagay sa bag."),
    t("Check your first aid kit and replace supplies you’ve used.", "Suriin ang first aid kit at palitan ang mga nagamit na."),
    t("Pack drinking water for everyone in your household.", "Maghanda ng inuming tubig para sa bawat kasama sa bahay."),
  ];
  return (
    <section id="go-bag" className={s.kit} aria-labelledby="kit-title">
      <div className={s.tip}>
        <p className={s.label}>{t("Tip of the day", "Tip ngayong araw")}</p>
        <p>{day === null ? "…" : tips[day % tips.length]}</p>
        <Image src="/go-bag.webp" alt="" width={580} height={580} unoptimized />
      </div>
      <div className={s.list}>
        <h2 id="kit-title">{t("Pack your go bag", "Ihanda ang go bag mo")}</h2>
        <p className={s.note}>{t("Start with these basics. Add what your household needs.", "Magsimula rito. Idagdag ang iba pang kailangan ng pamilya mo.")}</p>
        <div className={s.progress} role="status"><progress aria-labelledby="kit-title" value={checked.length} max={supplies.length} />{checked.length} / {supplies.length}</div>
        {supplies.map(([id, en, fil]) => <label key={id}>
          <input type="checkbox" checked={checked.includes(id)} disabled={storage === "loading"} onChange={() => toggle(id)} />
          {t(en, fil)}
        </label>)}
        <p className={s.note} aria-live="polite">{storage === "memory" ? t("Storage unavailable. Changes last only on this page.", "Hindi ma-save. Mawawala ang mga pagbabago kapag umalis ka sa page.") : storage === "local" ? t("Progress stays in this browser only.", "Sa browser na ito lang naka-save ang progreso.") : null}</p>
        <p className={s.sources}>{t("Guidance from", "Batay sa gabay ng")} <a href={prc}>Philippine Red Cross</a> · <a href={kit}>American Red Cross</a></p>
      </div>
    </section>
  );
}
