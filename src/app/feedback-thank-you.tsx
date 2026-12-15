"use client";

import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web";

export function FeedbackThankYou({ message }: { message: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let animation: AnimationItem | undefined;
    const hide = () => setPlaying(false);
    void import("lottie-web").then(({ default: lottie }) => {
      if (disposed) return;
      animation = lottie.loadAnimation({
        container: element,
        renderer: "svg",
        loop: false,
        autoplay: false,
        path: "/feedback-thank-you.json",
      });
      animation.addEventListener("DOMLoaded", () => {
        setPlaying(true);
        animation?.play();
      });
      animation.addEventListener("complete", hide);
      animation.addEventListener("data_failed", hide);
      animation.addEventListener("error", hide);
    }).catch(() => {
      if (!disposed) hide();
    });
    return () => {
      disposed = true;
      animation?.destroy();
    };
  }, []);

  return (
    <>
      <p role="status">{message}</p>
      <div className="feedback-success-popup" hidden={!playing} aria-hidden="true">
        <div className="feedback-success-animation" ref={container} />
        <p>{message}</p>
      </div>
    </>
  );
}
