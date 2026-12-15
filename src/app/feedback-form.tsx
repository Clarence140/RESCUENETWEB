import { Suspense } from "react";
import { translator, type Language } from "./language";

export type FeedbackSearch = Promise<{ feedback?: string | string[] }>;

function FeedbackForm({ language, status }: { language: Language; status?: string | string[] }) {
  const t = translator(language);
  const messages: Record<string, string> = {
    sent: t("Thanks. Your feedback was sent.", "Salamat. Naipadala na ang feedback mo."),
    invalid: t("Enter a message up to 1,000 characters.", "Maglagay ng mensaheng hanggang 1,000 character."),
    limited: t("The feedback limit has been reached. Try again later.", "Naabot na ang limit sa pagpapadala ng feedback. Subukan ulit mamaya."),
    unavailable: t("Feedback is temporarily unavailable. Try again later.", "Hindi muna makapagpadala ng feedback. Subukan ulit mamaya."),
  };

  return (
    <section id="feedback" className="card website-form feedback-form" aria-label={t("Feedback form", "Form para sa feedback")}>
      {typeof status === "string" && Object.hasOwn(messages, status) && <p role={status === "sent" ? "status" : "alert"}>{messages[status]}</p>}
      <form action="/api/feedback" method="post">
        <input type="hidden" name="language" value={language} />
        <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label>
          {t("Your message", "Mensahe mo")}
          <textarea name="message" required maxLength={1000} rows={8} aria-describedby="feedback-guide" />
        </label>
        <p id="feedback-guide">{t("Up to 1,000 characters. Leave out phone numbers and personal details.", "Hanggang 1,000 character. Iwasang maglagay ng phone number o personal na detalye.")}</p>
        <button className="button button-primary">{t("Send feedback", "Ipadala ang feedback")}</button>
      </form>
    </section>
  );
}

async function FeedbackWithStatus({ language, searchParams }: { language: Language; searchParams: FeedbackSearch }) {
  const { feedback } = await searchParams;
  return <FeedbackForm language={language} status={feedback} />;
}

export function FeedbackPage({ language, searchParams }: { language: Language; searchParams: FeedbackSearch }) {
  const t = translator(language);
  return (
    <div className="container interior release-page">
      <header className="page-heading">
        <h1>{t("Share your feedback", "Magbigay ng feedback")}</h1>
        <p>{t(
          "Every suggestion or issue report helps us decide what to improve and keep RescueNet going. If you ran into a problem, tell us where it happened in the app or on the website.",
          "Malaking tulong ang mga suhestiyon at report mo para malaman namin kung ano ang dapat ayusin at maipagpatuloy ang RescueNet. Kung may napansin kang problema, sabihin kung saan ito nangyari sa app o website.",
        )}</p>
      </header>
      <Suspense fallback={<FeedbackForm language={language} />}>
        <FeedbackWithStatus language={language} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
