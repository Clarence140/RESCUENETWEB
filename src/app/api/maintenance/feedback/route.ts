import { timingSafeEqual } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { cleanUpAdminSessions } from "../../../../lib/admin-session";
import { cleanUpFeedback } from "../../../../lib/feedback-reports";
import { getFirebase } from "../../../../lib/firebase";
import { cleanMobileCallFeedbackReceipts } from "../../../../lib/mobile-call-feedback";
import { requestLimitsCollection } from "../../../../lib/request-limits";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const provided = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret ?? ""}`);
  const headers = { "Cache-Control": "private, no-store" };
  if (!secret || secret.length < 32 || provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return new Response(null, { status: 401, headers });
  }

  try {
    const firebase = getFirebase();
    if (firebase) {
      const now = new Date();
      const removed = await cleanUpFeedback(firebase.db, now);
      const removedCallFeedbackReceipts = await cleanMobileCallFeedbackReceipts(firebase.db, now);
      const expired = firebase.db.collection(requestLimitsCollection).where("expiresAt", "<=", Timestamp.fromDate(now)).limit(400);
      const expiredLimits = await firebase.db.runTransaction(async (transaction) => {
        const records = await transaction.get(expired);
        for (const record of records.docs) transaction.delete(record.ref);
        return records.size;
      });
      const expiredAdminSessions = await cleanUpAdminSessions(firebase.db, now);
      return Response.json({ removed, removedCallFeedbackReceipts, expiredLimits, expiredAdminSessions }, { headers });
    }
  } catch {
    console.error("RescueNet feedback cleanup failed.");
  }
  return new Response(null, { status: 503, headers });
}
