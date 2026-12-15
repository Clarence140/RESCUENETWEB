import { timingSafeEqual } from "node:crypto";
import { cleanUpFeedback } from "../../../../lib/feedback-reports";
import { getFirebase } from "../../../../lib/firebase";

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
      const removed = await cleanUpFeedback(firebase.db, new Date());
      return Response.json({ removed }, { headers });
    }
  } catch {
    console.error("RescueNet feedback cleanup failed.");
  }
  return new Response(null, { status: 503, headers });
}
