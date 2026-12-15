import "server-only";
import { FieldPath, FieldValue, Timestamp, type Firestore, type Transaction } from "firebase-admin/firestore";
import { feedbackTopics, readRegion, readTopic, regions } from "../app/feedback-options";

const dayMs = 24 * 60 * 60 * 1000;
const batchSize = 100;
export const feedbackSummaries = "websiteFeedbackWeekly";

export function feedbackWeekStart(date: Date) {
  const manila = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const daysSinceMonday = (manila.getUTCDay() + 6) % 7;
  manila.setUTCDate(manila.getUTCDate() - daysSinceMonday);
  return manila.toISOString().slice(0, 10);
}

export function feedbackReportLines(group: "region" | "topic", counts: unknown) {
  const labels = group === "region" ? regions : Object.fromEntries(
    Object.entries(feedbackTopics).map(([key, label]) => [key, label[0]]),
  );
  return Object.entries(labels).flatMap(([key, label]) => {
    if ((group === "topic" && key === "unknown") || !counts || typeof counts !== "object" || !Object.hasOwn(counts, key)) return [];
    const count = (counts as Record<string, unknown>)[key];
    return typeof count === "number" && Number.isSafeInteger(count) && count > 0 ? [{ label, count }] : [];
  }).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function recordFeedbackSummary(
  transaction: Transaction, db: Firestore, week: string, region: unknown, topic?: unknown,
) {
  const knownTopic = readTopic(topic);
  transaction.set(db.collection(feedbackSummaries).doc(week), {
    total: FieldValue.increment(1),
    byRegion: { [readRegion(region)]: FieldValue.increment(1) },
    ...(knownTopic === "unknown" ? {} : { byTopic: { [knownTopic]: FieldValue.increment(1) } }),
  }, { merge: true });
}

export async function cleanUpFeedback(db: Firestore, now: Date) {
  const cutoff = Timestamp.fromMillis(now.getTime() - 7 * dayMs);
  const expired = db.collection("websiteFeedback")
    .where("receivedAt", "<=", cutoff)
    .orderBy("receivedAt")
    .orderBy(FieldPath.documentId())
    .limit(batchSize);
  let removed = 0;

  // Bound the catch-up work per invocation. Each batch commits its summaries and deletions together.
  for (let batch = 0; batch < 5; batch++) {
    const count = await db.runTransaction(async (transaction) => {
      const entries = await transaction.get(expired);
      for (const entry of entries.docs) {
        const receivedAt = entry.get("receivedAt");
        if (entry.get("includedInWeeklySummary") !== true && receivedAt instanceof Timestamp) {
          recordFeedbackSummary(transaction, db, feedbackWeekStart(receivedAt.toDate()), entry.get("region"), entry.get("topic"));
        }
        transaction.delete(entry.ref);
      }
      return entries.size;
    });
    removed += count;
    if (count < batchSize) break;
  }
  return removed;
}
