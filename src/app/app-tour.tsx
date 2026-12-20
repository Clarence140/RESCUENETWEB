"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import homeScreen from "./home-assets/android-home.webp";
import actionPlanScreen from "./home-assets/action-plan.jpg";
import styles from "./app-tour.module.css";
import { sitePath, translator, type Language } from "./language";

export function AppTour({ language }: { language: Language }) {
  const t = translator(language);
  const screens = [
    {
      id: "home",
      label: t("Home", "Home"),
      title: t("Choose an area and service", "Piliin ang lugar at serbisyo"),
      description: t(
        "The home screen keeps your selected area and emergency services together. This example uses Tuguegarao City.",
        "Magkasama sa home screen ang napiling lugar at mga emergency service. Tuguegarao City ang halimbawang lugar dito.",
      ),
      alt: t(
        "Actual RescueNet Android home screen in Filipino with Tuguegarao City and emergency service choices.",
        "Aktuwal na home screen ng RescueNet sa Android. Tuguegarao City ang halimbawa at makikita ang mga pagpipilian sa emergency.",
      ),
      image: homeScreen,
    },
    {
      id: "guide",
      label: t("Action plan", "Gabay sa sitwasyon"),
      title: t("Review steps for the situation", "Tingnan ang gabay para sa sitwasyon"),
      description: t(
        "This actual screen shows disaster types before the app presents the related safety guidance and local contacts.",
        "Ipinapakita ng aktuwal na screen na ito ang mga uri ng sakuna bago ilabas ang kaugnay na gabay sa kaligtasan at mga lokal na contact.",
      ),
      alt: t(
        "Actual RescueNet action plan screen in Filipino listing flood, storm, earthquake, landslide, and unsure options.",
        "Aktuwal na action plan screen ng RescueNet sa Filipino na may pagpipilian para sa baha, bagyo, lindol, pagguho, at hindi sigurado.",
      ),
      image: actionPlanScreen,
    },
  ] as const;
  const [selectedId, setSelectedId] = useState<(typeof screens)[number]["id"]>("home");
  const active = screens.find((screen) => screen.id === selectedId) ?? screens[0];

  return (
    <section className={styles.section + " container"} aria-labelledby="app-preview-title">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>{t("A look inside the app", "Silipin ang loob ng app")}</p>
        <h2 id="app-preview-title">{t("A clear path to the contact you need.", "Diretsong paraan para makita ang contact na kailangan mo.")}</h2>
        <p className={styles.intro}>
          {t(
            "These are real RescueNet screens. Select a view to see how the app starts with your area, then guides you to the next step.",
            "Mga aktuwal na screen ito ng RescueNet. Pumili ng view para makita kung paano nagsisimula ang app sa lugar mo at gagabay sa susunod na hakbang.",
          )}
        </p>
        <div className={styles.choices} role="group" aria-label={t("Choose an app screen", "Pumili ng screen ng app")}>
          {screens.map((screen) => (
            <button
              key={screen.id}
              type="button"
              className={active.id === screen.id ? styles.choiceActive : styles.choice}
              aria-pressed={active.id === screen.id}
              onClick={() => setSelectedId(screen.id)}
            >
              {screen.label}
            </button>
          ))}
        </div>
        <div className={styles.screenNote} aria-live="polite" aria-atomic="true">
          <span>{t("Selected screen", "Napiling screen")}</span>
          <h3>{active.title}</h3>
          <p>{active.description}</p>
        </div>
        <Link href={sitePath(language, "/how-it-works")} className="text-link">
          {t("See how RescueNet works", "Tingnan kung paano gamitin ang RescueNet")}
        </Link>
      </div>
      <figure className={styles.figure}>
        <div className={styles.phone}>
          <Image
            key={active.id}
            src={active.image}
            alt={active.alt}
            fill
            sizes="(max-width: 640px) 220px, (max-width: 960px) 260px, 300px"
            className={styles.screenImage}
          />
        </div>
        <figcaption>{t("Actual app screen · Filipino interface", "Aktuwal na screen ng app · interface sa Filipino")}</figcaption>
      </figure>
    </section>
  );
}
