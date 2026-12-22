"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { translator, type Language } from "./language";
import styles from "./home.module.css";

export function Responders({ language }: { language: Language }) {
  const t = translator(language);
  const team = [
    ["firefighter", t("Firefighter", "Bumbero"), t("Do you know your nearest fire exit?", "Alam mo ba ang pinakamalapit na fire exit?"), t("Find Fire in the hotline directory.", "Hanapin ang Sunog sa mga hotline.")],
    ["medic", t("Medic", "Mediko"), t("When did you last check your first aid kit?", "Kailan mo huling sinuri ang first aid kit mo?"), t("Looking for medical help? Filter by service.", "Kailangan ng tulong medikal? Piliin ang serbisyo sa filter.")],
    ["rescuer", "Rescuer", t("What’s in your go bag?", "Ano ang laman ng go bag mo?"), t("Have you picked a family meeting place?", "Saan ang tagpuan ng pamilya ninyo?")],
    ["police", t("Police officer", "Pulis"), t("Know the number of your local station?", "Alam mo ba ang numero ng inyong presinto?"), t("Search for your town in the directory.", "Hanapin ang bayan mo sa listahan ng mga hotline.")],
    ["aap-roadside", "AAP", t("Need a tow? Check your AAP coverage.", "Kailangan ng towing? Tingnan ang sakop ng AAP mo."), t("Check AAP eligibility and possible fees.", "Alamin kung sakop ka ng AAP at kung may bayad.")],
  ];
  const [active, setActive] = useState<number | null>(null);
  const [turns, setTurns] = useState([0, 0, 0, 0, 0]);
  function speak(index: number) {
    setActive(index);
    setTurns(previous => previous.map((turn, i) => i === index ? turn + 1 : turn));
  }
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active === null) return;
    function dismiss(event: PointerEvent) {
      if (!stage.current?.contains(event.target as Node)) setActive(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [active]);
  const speaker = active === null ? null : team[active];
  return (
    <div ref={stage} className={styles.stage} role="group" aria-label={t("Meet the responders", "Kilalanin ang mga responder")}
      onPointerLeave={event => {
        if (event.pointerType === "mouse" && !event.currentTarget.querySelector(":focus-visible")) setActive(null);
      }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(null); }}>
      <div className={styles.dialog} role="status" aria-atomic="true">
        {speaker && active !== null ?
          <div className={styles.bubble} style={{ "--anchor": (10 + active * 20) + "%", "--target": (10 + active * 20) + "cqw" } as React.CSSProperties} key={speaker[0] + turns[active]}>
            <strong>{speaker[1]}</strong> {speaker[2 + (turns[active] - 1) % 2]}
            <span />
          </div> :
          <p>{t("Choose a responder to hear from the team", "Pumili ng responder para makausap siya")}</p>}
      </div>
      <div className={styles.team}>
        {team.map(([id, name], i) => (
          <button type="button" key={id} aria-label={name} aria-pressed={active === i}
            onPointerEnter={event => { if (event.pointerType === "mouse") speak(i); }}
            onFocus={event => { if (event.currentTarget.matches(":focus-visible") && active !== i) speak(i); }}
            onClick={() => speak(i)}>
            <Image src={"/responders/" + id + ".webp"} alt="" fill unoptimized loading="eager" draggable={false} />
          </button>
        ))}
      </div>
    </div>
  );
}
