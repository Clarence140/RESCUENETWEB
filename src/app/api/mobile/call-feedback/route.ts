import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getFirebase } from "../../../../lib/firebase";
import { feedbackWeekStart } from "../../../../lib/feedback-reports";
import { recordRequest, recentRequests, requestLimitKey, requestLimitsCollection } from "../../../../lib/request-limits";
import { feedbackContactKey, parseMobileCallFeedback, receiptExpiry, resolveFeedbackArea } from "../../../../lib/mobile-call-feedback";

const requestWindowMs = 24 * 60 * 60 * 1000;
const dedupeCollection = "mobileCallFeedbackReceipts";
const summaryCollection = "mobileCallFeedbackWeekly";

async function readJson(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json" || !request.body) return null;
  const contentLength = request.headers.get("content-length");
  if (contentLength && (!/^\d+$/.test(contentLength) || Number(contentLength) > 4096)) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 4096) {
        void reader.cancel().catch(() => {});
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode()) as unknown;
  } catch {
    void reader.cancel().catch(() => {});
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  const payload = parseMobileCallFeedback(await readJson(request));
  if (!payload) return Response.json({ ok: false, error: "invalid_feedback" }, { status: 400, headers });
  const area = resolveFeedbackArea(payload);
  if (!area) return Response.json({ ok: false, error: "unsupported_service_area" }, { status: 422, headers });

  // The development emulator can exercise the full client payload without writing test data to Firestore.
  if (process.env.NODE_ENV === "development" && new URL(request.url).searchParams.get("dryRun") === "1") {
    return Response.json({ ok: true, dryRun: true }, { headers });
  }

  const firebase = getFirebase();
  const visitor = requestLimitKey(request, "mobile-call-feedback");
  if (!firebase || !visitor) return Response.json({ ok: false, error: "temporarily_unavailable" }, { status: 503, headers });

  try {
    const now = new Date();
    const time = now.getTime();
    const day = now.toISOString().slice(0, 10);
    const weekStart = feedbackWeekStart(now);
    const rates = firebase.db.collection(requestLimitsCollection);
    const visitorRef = rates.doc(`mobile-call-feedback-${visitor}`);
    const dailyRef = rates.doc(`mobile-call-feedback-day-${day}`);
    const receiptRef = firebase.db.collection(dedupeCollection).doc(payload.eventId);
    const contactKey = feedbackContactKey(payload, area);
    const summaryRef = firebase.db.collection(summaryCollection).doc(`${weekStart}-${contactKey}`);
    const status = await firebase.db.runTransaction(async (transaction) => {
      const [receipt, visitorRecord, dayRecord] = await transaction.getAll(receiptRef, visitorRef, dailyRef);
      if (receipt.exists) return "duplicate";
      const recent = recentRequests(visitorRecord, time, requestWindowMs);
      if (recent.length >= 20 || (dayRecord.get("count") ?? 0) >= 5000) return "limited";
      transaction.set(visitorRef, recordRequest(recent, time, requestWindowMs));
      transaction.set(dailyRef, {
        count: FieldValue.increment(1),
        expiresAt: Timestamp.fromMillis(Date.parse(day) + requestWindowMs),
      }, { merge: true });
      transaction.set(receiptRef, { expiresAt: receiptExpiry(now) });
      transaction.set(summaryRef, {
        contactKey,
        weekStart,
        region: area.region,
        province: area.province,
        city: area.locality,
        district: payload.district,
        service: payload.service,
        hotlineName: payload.hotlineName,
        hotlineNumber: payload.hotlineNumber,
        counts: { [payload.response]: FieldValue.increment(1) },
        versions: { [`v${payload.appVersion.replaceAll(".", "_")}`]: FieldValue.increment(1) },
        updatedAt: Timestamp.fromDate(now),
      }, { merge: true });
      return "accepted";
    });
    if (status === "limited") return Response.json({ ok: false, error: "rate_limited" }, { status: 429, headers });
    return Response.json({ ok: true, duplicate: status === "duplicate" }, { headers });
  } catch {
    console.warn("Unable to record RescueNet mobile call feedback.");
    return Response.json({ ok: false, error: "temporarily_unavailable" }, { status: 503, headers });
  }
}
