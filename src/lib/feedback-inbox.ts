import "server-only";
import { FieldPath, Timestamp, type Firestore, type QueryDocumentSnapshot } from "firebase-admin/firestore";
import { readRegion, regions } from "../app/feedback-options";

export const feedbackInboxPath = "/cwcadmin/feedback";
export const feedbackPageSizes = [10, 25, 50] as const;
export const feedbackPeriods = {
  today: "Today (Philippine time)",
  "3": "Last 3 days",
  "7": "Last 7 days",
} as const;

const dayMs = 86_400_000;
const manilaOffsetMs = 8 * 60 * 60 * 1000;
const documentId = /^[a-zA-Z0-9]{20}$/;

export type FeedbackSearch = Record<string, string | string[] | undefined>;

export function feedbackFilters(search?: FeedbackSearch) {
  const rawRegion = search?.region;
  const rawPeriod = search?.period;
  const size = feedbackPageSizes.find((value) => String(value) === search?.size) ?? feedbackPageSizes[0];
  const region = typeof rawRegion === "string" && Object.hasOwn(regions, rawRegion) ? readRegion(rawRegion) : "";
  const period = typeof rawPeriod === "string" && Object.hasOwn(feedbackPeriods, rawPeriod) ? rawPeriod as keyof typeof feedbackPeriods : "7";
  const before = typeof search?.before === "string" ? search.before : undefined;
  const after = typeof search?.after === "string" ? search.after : undefined;
  return { region, period, size, before, after };
}

type Filters = ReturnType<typeof feedbackFilters>;

export function feedbackInboxHref(filters: Filters, direction?: "before" | "after", cursor?: string) {
  const query = new URLSearchParams();
  if (filters.region) query.set("region", filters.region);
  if (filters.period !== "7") query.set("period", filters.period);
  if (filters.size !== feedbackPageSizes[0]) query.set("size", String(filters.size));
  if (direction && cursor) query.set(direction, cursor);
  return `${feedbackInboxPath}${query.size ? `?${query}` : ""}#feedback-inbox`;
}

export function feedbackCursor(doc: QueryDocumentSnapshot | undefined) {
  const date = doc?.get("receivedAt");
  return doc && date instanceof Timestamp ? `${date.seconds}.${date.nanoseconds}.${doc.id}` : undefined;
}

export async function readFeedbackInbox(db: Firestore, filters: Filters, now = Date.now()) {
  const recentStart = filters.period === "today"
    ? Math.floor((now + manilaOffsetMs) / dayMs) * dayMs - manilaOffsetMs
    : now - Number(filters.period) * dayMs;
  const inbox = db.collection("websiteFeedback");
  const rawCursor = filters.before ?? filters.after;
  const encoded = rawCursor?.match(/^(\d{1,10})\.(\d{1,9})\.([a-zA-Z0-9]{20})$/);
  let boundary: [Timestamp, string] | undefined;
  if (encoded) {
    boundary = [new Timestamp(Number(encoded[1]), Number(encoded[2])), encoded[3]];
  } else if (rawCursor && documentId.test(rawCursor)) {
    // Older inbox links used the document ID alone.
    const record = await inbox.doc(rawCursor).get();
    const date = record.get("receivedAt");
    if (date instanceof Timestamp) boundary = [date, record.id];
  }

  const backward = !!filters.before && !!boundary;
  const order = backward ? "asc" : "desc";
  const range = inbox.where("receivedAt", ">=", Timestamp.fromMillis(recentStart))
    .orderBy("receivedAt", order).orderBy(FieldPath.documentId(), order);
  const matches: QueryDocumentSnapshot[] = [];
  const limit = filters.region ? 75 : filters.size + 1;
  let position: QueryDocumentSnapshot | undefined;

  // Scan the bounded date range in chunks so region filters also cover legacy records
  // with no region field, without requiring a new Firestore composite index.
  while (matches.length <= filters.size) {
    const batch = position ? range.startAfter(position) : boundary ? range.startAfter(...boundary) : range;
    const { docs } = await batch.limit(limit).get();
    for (const doc of docs) {
      if (!filters.region || readRegion(doc.get("region")) === filters.region) matches.push(doc);
      if (matches.length > filters.size) break;
    }
    if (docs.length < limit) break;
    position = docs.at(-1);
  }

  const results = matches.slice(0, filters.size);
  if (backward) results.reverse();
  return {
    results,
    hasNewer: backward ? matches.length > filters.size : !!boundary,
    hasOlder: backward || matches.length > filters.size,
  };
}
