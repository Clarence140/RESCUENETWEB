"use client";

import { useState } from "react";
import { feedbackMessageLimit } from "./feedback-options";
import { dateLocale, translator, type Language } from "./language";

export function FeedbackMessage({ language }: { language: Language }) {
  const [message, setMessage] = useState("");
  const t = translator(language);
  const format = new Intl.NumberFormat(dateLocale(language));
  const counter = `${format.format(message.length)} / ${format.format(feedbackMessageLimit)}`;

  return (
    <div className="feedback-message">
      <div className="feedback-message-heading">
        <label htmlFor="feedback-message">{t("Your message", "Mensahe mo")}</label>
        <span id="feedback-counter">{counter}<span className="sr-only">{t(" characters", " na character")}</span></span>
      </div>
      <textarea
        id="feedback-message"
        name="message"
        required
        maxLength={feedbackMessageLimit}
        rows={8}
        value={message}
        onChange={(event) => setMessage(event.currentTarget.value)}
        placeholder={t("What worked well, or what could we improve?", "Ano ang nakatulong sa iyo o dapat pa naming ayusin?")}
        aria-describedby="feedback-guide feedback-counter"
      />
    </div>
  );
}
