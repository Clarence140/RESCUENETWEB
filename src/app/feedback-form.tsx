import { Suspense } from "react";
import { FeedbackMessage } from "./feedback-message";
import { FeedbackThankYou } from "./feedback-thank-you";
import { translator, type Language } from "./language";

export type FeedbackSearch = Promise<{ feedback?: string | string[] }>;

async function FeedbackStatus({ language, searchParams }: { language: Language; searchParams: FeedbackSearch }) {
  const { feedback: status } = await searchParams;
  const t = translator(language);
  const messages: Record<string, string> = {
    sent: t("Thanks. Your feedback was sent.", "Salamat. Naipadala na ang feedback mo."),
    invalid: t("Enter a message up to 1,000 characters.", "Maglagay ng mensaheng hanggang 1,000 character."),
    limited: t(
      "This connection has sent 3 messages in the last 24 hours. Please wait up to 24 hours before sending more feedback.",
      "Naka-3 mensahe na ang koneksyong ito sa nakalipas na 24 oras. Maghintay nang hanggang 24 oras bago magpadala ulit.",
    ),
    full: t(
      "The site has reached its daily feedback limit. Please try again later.",
      "Naabot na ang feedback limit ng website para sa araw na ito. Subukan ulit mamaya.",
    ),
    unavailable: t("Feedback is temporarily unavailable. Try again later.", "Hindi muna makapagpadala ng feedback. Subukan ulit mamaya."),
  };

  if (status === "sent") return <FeedbackThankYou message={messages.sent} />;
  return typeof status === "string" && Object.hasOwn(messages, status)
    ? <p role="alert">{messages[status]}</p>
    : null;
}

function FeedbackForm({ language, searchParams }: { language: Language; searchParams: FeedbackSearch }) {
  const t = translator(language);
  return (
    <section id="feedback" className="card website-form feedback-form" aria-label={t("Feedback form", "Form para sa feedback")}>
      <Suspense fallback={null}><FeedbackStatus language={language} searchParams={searchParams} /></Suspense>
      <form action="/api/feedback" method="post">
        <input type="hidden" name="language" value={language} />
        <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <FeedbackMessage language={language} />
        <p id="feedback-guide">{t("Leave out phone numbers and personal details.", "Iwasang maglagay ng phone number o personal na detalye.")}</p>
        <p>{t(
          "Messages are kept for about a week. We use your approximate network region for weekly totals.",
          "Mga isang linggo lang nakatago ang mensahe. Ginagamit namin ang tinatayang rehiyon ng network mo sa lingguhang bilang.",
        )}</p>
        <button className="button button-primary">{t("Send feedback", "Ipadala ang feedback")}</button>
      </form>
    </section>
  );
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
      <FeedbackForm language={language} searchParams={searchParams} />
    </div>
  );
}
