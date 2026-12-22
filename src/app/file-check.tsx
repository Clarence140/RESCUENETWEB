"use client";

import { useRef, useState } from "react";
import { translator, type Language } from "./language";
import releases from "./android-builds.json";
import { Icon } from "./icons";
import s from "./install.module.css";

type Result = { state: "reading" | "invalid" | "error" | "unknown" | "match"; name: string; hash?: string; version?: string };

export function FileCheck({ language }: { language: Language }) {
  const t = translator(language);
  const [result, setResult] = useState<Result>();
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef(0);

  async function verify(file?: File) {
    if (!file) return;
    const id = ++request.current;
    const name = file.name;
    if (!/\.apk$/i.test(name) || !file.size || file.size > 150_000_000) {
      setResult({ state: "invalid", name });
      return;
    }
    setResult({ state: "reading", name });
    try {
      const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
      if (id !== request.current) return;
      const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      const build = releases.builds.find(entry => entry.sha256 === hash && entry.bytes === file.size);
      setResult({ state: build ? "match" : "unknown", name, hash, version: build?.version });
    } catch {
      if (id === request.current) setResult({ state: "error", name });
    }
  }

  const messages = {
    reading: t("Checking your file…", "Sinusuri ang file…"),
    invalid: t("Choose one complete .apk file under 150 MB. Don’t install this file.", "Pumili ng isang buong .apk file na wala pang 150 MB. Huwag i-install ang file na ito."),
    error: t("Couldn’t check this file. Try a current browser over HTTPS or use the manual steps below.", "Hindi nasuri ang file. Gumamit ng updated na browser sa HTTPS o sundin ang manual na paraan sa ibaba."),
    unknown: t("No match. Don’t install this file. Download a fresh copy from this page.", "Hindi tugma. Huwag itong i-install. Mag-download ulit mula sa pahinang ito."),
    match: t("Matches RescueNet", "Tugma sa RescueNet") + " v" + result?.version,
  };

  return (
    <section className={s.check} id="verify" aria-labelledby="verify-title">
      <h2 id="verify-title">{t("Check your download", "Suriin ang na-download mo")}</h2>
      <p>{t("Select the APK from Downloads. Your browser compares its digital fingerprint (SHA-256) with our records. Your file stays on this device.", "Piliin ang APK sa Downloads. Ikukumpara ng browser ang fingerprint ng file (SHA-256) sa tala namin. Hindi ia-upload ang file.")}</p>
      <input ref={input} type="file" hidden accept=".apk,application/vnd.android.package-archive" onChange={e => {
        verify(e.target.files?.[0]);
        e.target.value = "";
      }} />
      <button className={s.drop} data-over={over} type="button" onClick={() => input.current?.click()}
        onDragOver={e => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={e => {
          e.preventDefault();
          setOver(false);
          if (e.dataTransfer.files.length === 1) verify(e.dataTransfer.files[0]);
          else { request.current++; setResult({ state: "invalid", name: "" }); }
        }}>
        <Icon name="shield" size={30} />
        <strong>{t("Choose APK file", "Pumili ng APK file")}</strong>
        <span>{t("or drop it here", "o i-drop dito")}</span>
      </button>
      <div role="status" aria-live="polite" aria-atomic="true">
        {result && <div className={s.result} data-state={result.state}>
          <small>{result.name}</small>
          <strong>{messages[result.state]}</strong>
          {result.state === "match" && result.version !== releases.published &&
            <p>{t("This differs from the version offered here. Confirm your source before installing.", "Iba ito sa bersyon na inaalok dito. Tiyakin muna ang pinagmulan bago i-install.")}</p>}
          {result.hash && <code>SHA-256 · {result.hash}</code>}
        </div>}
      </div>
      <p className={s.fine}>{t("A match confirms identical file contents. It is not a malware scan. Keep Google Play Protect on.", "Kapag tugma, pareho ang laman ng file. Hindi nito sinusuri kung may malware. Panatilihing naka-on ang Google Play Protect.")}</p>
    </section>
  );
}
