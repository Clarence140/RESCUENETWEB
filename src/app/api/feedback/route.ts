import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { feedbackMessageLimit } from "../../feedback-options";
import { sitePath } from "../../language";
import { feedbackWeekStart, recordFeedbackSummary } from "../../../lib/feedback-reports";
import { getFirebase } from "../../../lib/firebase";
import { recentRequests, recordRequest, requestLimitKey, requestLimitsCollection } from "../../../lib/request-limits";
import { estimateRequestRegion, isSameOrigin, readForm, redirectAfterPost } from "../../../lib/website-request";

const visitorWindowMs = 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const form = await readForm(request);
  const language = form?.get("language") === "fil" ? "fil" : "en";
  const page = sitePath(language, "/feedback");
  const result = (status: string) => redirectAfterPost(`${page}?feedback=${status}#feedback`);
  const message = form?.get("message")?.trim();
  if (!message || message.length > feedbackMessageLimit) return result("invalid");
  if (form?.get("website")) return result("sent");
  const region = estimateRequestRegion(request);

  try {
    const firebase = getFirebase();
    const visitor = requestLimitKey(request, "rolling-day");
    if (!firebase || !visitor) return result("unavailable");
    const rates = firebase.db.collection(requestLimitsCollection);
    const perVisitor = rates.doc(`rolling-${visitor}`);
    const entry = firebase.db.collection("websiteFeedback").doc();
    const status = await firebase.db.runTransaction(async (transaction) => {
      const now = new Date();
      const time = now.getTime();
      const day = now.toISOString().slice(0, 10);
      const daily = rates.doc(`day-${day}`);
      const [visitorRecord, dayCount] = await transaction.getAll(perVisitor, daily);
      const recent = recentRequests(visitorRecord, time, visitorWindowMs);
      if (recent.length >= 3) return "limited";
      if ((dayCount.get("count") ?? 0) >= 200) return "full";

      transaction.set(perVisitor, recordRequest(recent, time, visitorWindowMs));
      transaction.set(daily, {
        count: FieldValue.increment(1),
        expiresAt: Timestamp.fromMillis(Date.parse(day) + visitorWindowMs),
      }, { merge: true });
      transaction.set(entry, { message, language, region, receivedAt: Timestamp.fromDate(now), includedInWeeklySummary: true });
      recordFeedbackSummary(transaction, firebase.db, feedbackWeekStart(now), region);
      return "sent";
    });
    return result(status);
  } catch {
    console.warn("Unable to save RescueNet website feedback.");
    return result("unavailable");
  }
}
