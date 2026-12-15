import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { readRegion, readTopic } from "../../feedback-options";
import { sitePath } from "../../language";
import { feedbackWeekStart, recordFeedbackSummary } from "../../../lib/feedback-reports";
import { getFirebase } from "../../../lib/firebase";
import { isSameOrigin, readForm, redirectAfterPost } from "../../../lib/website-request";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const form = await readForm(request);
  const language = form?.get("language") === "fil" ? "fil" : "en";
  const page = sitePath(language, "/feedback");
  const result = (status: string) => redirectAfterPost(`${page}?feedback=${status}#feedback`);
  const message = form?.get("message")?.trim();
  if (!message || message.length > 1000) return result("invalid");
  if (form?.get("website")) return result("sent");
  const region = readRegion(form?.get("region"));
  const topic = readTopic(form?.get("topic"));

  try {
    const firebase = getFirebase();
    const secret = process.env.FEEDBACK_RATE_SECRET;
    const ip = process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ?? ""
      : process.env.NODE_ENV === "development" ? "127.0.0.1" : "";
    if (!firebase || !secret || secret.length < 32 || !isIP(ip)) return result("unavailable");

    const now = new Date();
    const hour = now.toISOString().slice(0, 13);
    const visitor = createHmac("sha256", secret).update(`${hour}|${ip}`).digest("hex");
    const rates = firebase.db.collection("feedbackLimits");
    const perVisitor = rates.doc(`visitor-${visitor}`);
    const daily = rates.doc(`day-${now.toISOString().slice(0, 10)}`);
    const entry = firebase.db.collection("websiteFeedback").doc();
    const accepted = await firebase.db.runTransaction(async (transaction) => {
      const [visitorCount, dayCount] = await transaction.getAll(perVisitor, daily);
      if ((visitorCount.get("count") ?? 0) >= 3 || (dayCount.get("count") ?? 0) >= 200) return false;
      const count = { count: FieldValue.increment(1) };
      transaction.set(perVisitor, count, { merge: true });
      transaction.set(daily, count, { merge: true });
      transaction.set(entry, { message, language, region, topic, receivedAt: Timestamp.fromDate(now), includedInWeeklySummary: true });
      recordFeedbackSummary(transaction, firebase.db, feedbackWeekStart(now), region, topic);
      return true;
    });
    return result(accepted ? "sent" : "limited");
  } catch {
    console.warn("Unable to save RescueNet website feedback.");
    return result("unavailable");
  }
}
