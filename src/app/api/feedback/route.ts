import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { feedbackMessageLimit } from "../../feedback-options";
import { sitePath } from "../../language";
import { feedbackWeekStart, recordFeedbackSummary } from "../../../lib/feedback-reports";
import { getFirebase } from "../../../lib/firebase";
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
    const secret = process.env.FEEDBACK_RATE_SECRET;
    const ip = process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ?? ""
      : process.env.NODE_ENV === "development" ? "127.0.0.1" : "";
    if (!firebase || !secret || secret.length < 32 || !isIP(ip)) return result("unavailable");

    const visitor = createHmac("sha256", secret).update(`rolling-day|${ip}`).digest("hex");
    const rates = firebase.db.collection("feedbackLimits");
    const perVisitor = rates.doc(`rolling-${visitor}`);
    const entry = firebase.db.collection("websiteFeedback").doc();
    const status = await firebase.db.runTransaction(async (transaction) => {
      const now = new Date();
      const time = now.getTime();
      const day = now.toISOString().slice(0, 10);
      const daily = rates.doc(`day-${day}`);
      const [visitorRecord, dayCount] = await transaction.getAll(perVisitor, daily);
      const history: number[] = visitorRecord.get("acceptedAt") ?? [];
      const recent = history.filter((acceptedAt) => acceptedAt > time - visitorWindowMs);
      if (recent.length >= 3) return "limited";
      if ((dayCount.get("count") ?? 0) >= 200) return "full";

      const acceptedAt = [...recent, time];
      transaction.set(perVisitor, {
        acceptedAt,
        expiresAt: Timestamp.fromMillis(Math.max(...acceptedAt) + visitorWindowMs),
      });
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
