"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { translator, type Language } from "./language";
import s from "./tutorial.module.css";

type Props = {
  slug: string;
  language: Language;
  title: string;
  chapters: { time: number; label: string }[];
};

export default function Player({ slug, language, title, chapters }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [current, setCurrent] = useState(0);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);
  const t = translator(language);
  const url = "/tutorials/" + slug;

  // Next can hide a cached route without removing its video from the DOM.
  useLayoutEffect(() => {
    const player = video.current;
    return () => player?.pause();
  }, []);

  async function jump(time: number) {
    const player = video.current;
    if (!player) return;
    player.currentTime = time;
    player.scrollIntoView({ block: "nearest" });
    try {
      await player.play();
    } catch {
      if (player.error) setError(true);
      else player.focus({ preventScroll: true });
    }
  }

  return (
    <div className={s.lesson}>
      <div className={s.screen}>
        <video ref={video} aria-label={title} controls playsInline preload="none"
          src={url + ".mp4"} poster={url + ".jpg"}
          onPlaying={() => setStarted(true)} onError={() => setError(true)}
          onTimeUpdate={({ currentTarget }) => {
            const seconds = currentTarget.currentTime;
            setCurrent(chapters.filter(({ time }) => time <= seconds).length - 1);
          }} />
        {!started && !error && (
          <button className={s.play} type="button" onClick={() => jump(0)}>
            <span aria-hidden="true">▶</span> {t("Play video", "Panoorin")}
          </button>
        )}
      </div>
      <section className={s.chapters}>
        <h2>{t("Jump to a chapter", "Pumili ng bahagi")}</h2>
        <p>{t("Filipino audio and subtitles", "Audio at subtitle sa Filipino")}</p>
        {error && <p role="alert">{t("Video unavailable. Try the link below or read the transcript.", "Hindi ma-play ang video. Subukan ang link o basahin ang transcript.")}</p>}
        <ol>
          {chapters.map(({ time, label }, i) => (
            <li key={time}>
              <button type="button" onClick={() => jump(time)} aria-current={current === i ? "time" : undefined}>
                <span>{Math.floor(Math.round(time) / 60)}:{String(Math.round(time) % 60).padStart(2, "0")}</span>
                {label}
              </button>
            </li>
          ))}
        </ol>
        <a href={url + ".mp4"} className="text-link">{t("Open video", "Buksan ang video")} · MP4 ({[5.7, 4.3, 52][slug === "installation" ? 0 : slug === "sha-256" ? 1 : 2]} MB)</a>
      </section>
    </div>
  );
}
