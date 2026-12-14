import { translator, type Language } from "./language";

export type FeedbackSearch = Promise<{ feedback?: string }>;

export function FeedbackForm({ language, status }: { language: Language; status?: string }) {
  const t = translator(language);
  const messages: Record<string, string> = {
    sent: t("Thanks. Your feedback was sent.", "Salamat. Naipadala na ang feedback mo."),
    invalid: t("Enter a message up to 1,000 characters.", "Maglagay ng message na hanggang 1,000 character."),
    limited: t("The feedback limit has been reached. Try again later.", "Naabot na ang feedback limit. Subukan ulit mamaya."),
    unavailable: t("Feedback is temporarily unavailable. Try again later.", "Pansamantalang unavailable ang feedback. Subukan ulit mamaya."),
  };

  return (
    <section id="feedback" className="card website-form feedback-form" aria-labelledby="feedback-title">
      <h2 id="feedback-title">{t("Send feedback", "Magpadala ng feedback")}</h2>
      {status && Object.hasOwn(messages, status) && <p role={status === "sent" ? "status" : "alert"}>{messages[status]}</p>}
      <form action="/api/feedback" method="post">
        <input type="hidden" name="language" value={language} />
        <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label>
          {t("Your message", "Message mo")}
          <textarea name="message" required maxLength={1000} rows={4} aria-describedby="feedback-guide" />
        </label>
        <p id="feedback-guide">{t("Up to 1,000 characters. Leave out phone numbers and personal details.", "Hanggang 1,000 character. Iwasang maglagay ng phone number o personal na detalye.")}</p>
        <button className="button button-primary">{t("Send feedback", "Ipadala ang feedback")}</button>
      </form>
    </section>
  );
}

export async function FeedbackWithStatus({ language, searchParams }: { language: Language; searchParams: FeedbackSearch }) {
  const { feedback } = await searchParams;
  return <FeedbackForm language={language} status={feedback} />;
}
