import "server-only";
import { createHash } from "node:crypto";
import { Timestamp, type Firestore } from "firebase-admin/firestore";
import snapshot from "../app/hotline-sources/snapshot.json";

export const callFeedbackResponseKeys = ["reached", "no_answer", "wrong_number", "did_not_call"] as const;
export type CallFeedbackResponse = (typeof callFeedbackResponseKeys)[number];

const allowedServices = new Set([
  "Fire",
  "Rescue",
  "Crime",
  "Medical Emergency",
  "Power & Utilities",
  "Roadside",
]);
const areaRows = snapshot.areas as Array<{ region: string; province: string; locality: string }>;
const aliasRegionLabels: Record<string, string> = {
  ncr: "National Capital Region (NCR)",
  car: "Cordillera Administrative Region (CAR)",
  "region i ilocos region": "Ilocos Region",
  "region ii cagayan valley": "Cagayan Valley",
  "region iii central luzon": "Central Luzon",
  "region iv a calabarzon": "CALABARZON",
  "region iv a calabarzon region": "CALABARZON",
  "region iv b mimaropa": "MIMAROPA",
  "region v bicol region": "Bicol Region",
};

export function normalizeFeedbackLabel(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function safeString(value: unknown, maxLength: number) {
  return typeof value === "string" && value.length <= maxLength && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)
    ? value.trim()
    : "";
}

function resolveRegion(raw: string) {
  const key = normalizeFeedbackLabel(raw);
  const alias = aliasRegionLabels[key];
  if (alias) return alias;
  const matched = areaRows.find((area) => normalizeFeedbackLabel(area.region) === key);
  if (matched) return matched.region;
  return areaRows.find((area) => key.endsWith(normalizeFeedbackLabel(area.region)))?.region ?? "";
}

export type MobileCallFeedbackInput = {
  eventId: string;
  response: CallFeedbackResponse;
  service: string;
  hotlineName: string;
  hotlineNumber: string;
  region: string;
  city: string;
  district: string;
  appVersion: string;
};

export function parseMobileCallFeedback(value: unknown): MobileCallFeedbackInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const eventId = safeString(raw.eventId, 64);
  const response = safeString(raw.response, 32) as CallFeedbackResponse;
  const service = safeString(raw.service, 48);
  const hotlineName = safeString(raw.hotlineName, 120);
  const hotlineNumber = safeString(raw.hotlineNumber, 40);
  const region = safeString(raw.region, 80);
  const city = safeString(raw.city, 100);
  const district = safeString(raw.district, 100);
  const appVersion = safeString(raw.appVersion, 24);
  if (!/^cf-\d{13}-[a-z0-9]{5,16}$/.test(eventId)) return null;
  if (!callFeedbackResponseKeys.includes(response)) return null;
  if (!allowedServices.has(service) || !hotlineName || !city || !region) return null;
  if (!/^[+\d().\s-]{1,40}$/.test(hotlineNumber) || hotlineNumber.replace(/\D/g, "").length < 3) return null;
  if (!/^\d+\.\d+\.\d+$/.test(appVersion)) return null;
  return { eventId, response, service, hotlineName, hotlineNumber, region, city, district, appVersion };
}

export function resolveFeedbackArea(input: Pick<MobileCallFeedbackInput, "region" | "city">) {
  const region = resolveRegion(input.region);
  const locality = normalizeFeedbackLabel(input.city);
  const matches = areaRows.filter((area) => normalizeFeedbackLabel(area.locality) === locality);
  const scoped = region ? matches.filter((area) => area.region === region) : matches;
  return scoped.length === 1 ? scoped[0] : null;
}

export function feedbackContactKey(input: MobileCallFeedbackInput, area: (typeof areaRows)[number]) {
  const number = input.hotlineNumber.replace(/[^\d+]/g, "");
  return createHash("sha256")
    .update([area.region, area.province, area.locality, input.district, input.service, input.hotlineName, number].map(normalizeFeedbackLabel).join("|"))
    .digest("hex")
    .slice(0, 32);
}

type ReportFilters = {
  period: "7" | "30" | "90";
  region: string;
  province: string;
  city: string;
  district: string;
  service: string;
};

export function callFeedbackFilters(search: Record<string, string | string[] | undefined>): ReportFilters {
  const value = (key: string) => typeof search[key] === "string" ? (search[key] as string).trim().slice(0, 100) : "";
  const rawPeriod = value("period");
  return {
    period: rawPeriod === "7" || rawPeriod === "90" ? rawPeriod : "30",
    region: value("region"),
    province: value("province"),
    city: value("city"),
    district: value("district"),
    service: value("service"),
  };
}

export async function readMobileCallFeedback(db: Firestore, filters: ReportFilters, now = Date.now()) {
  const cutoff = new Date(now - Number(filters.period) * 86_400_000).toISOString().slice(0, 10);
  const query = db.collection("mobileCallFeedbackWeekly")
    .where("weekStart", ">=", cutoff)
    .orderBy("weekStart", "desc")
    .limit(5000);
  const documents = (await query.get()).docs;
  const rows = new Map<string, {
    contactKey: string;
    region: string;
    province: string;
    city: string;
    district: string;
    service: string;
    hotlineName: string;
    hotlineNumber: string;
    weekStart: string;
    counts: Record<CallFeedbackResponse, number>;
  }>();
  for (const document of documents) {
    const region = String(document.get("region") ?? "");
    const province = String(document.get("province") ?? "");
    const city = String(document.get("city") ?? "");
    const district = String(document.get("district") ?? "");
    const service = String(document.get("service") ?? "");
    const matches = (actual: string, expected: string) => !expected || normalizeFeedbackLabel(actual).includes(normalizeFeedbackLabel(expected));
    if (!matches(region, filters.region) || !matches(province, filters.province) || !matches(city, filters.city) || !matches(district, filters.district) || !matches(service, filters.service)) continue;
    const contactKey = String(document.get("contactKey") ?? document.id);
    const current = rows.get(contactKey) ?? {
      contactKey,
      region,
      province,
      city,
      district,
      service,
      hotlineName: String(document.get("hotlineName") ?? ""),
      hotlineNumber: String(document.get("hotlineNumber") ?? ""),
      weekStart: String(document.get("weekStart") ?? ""),
      counts: { reached: 0, no_answer: 0, wrong_number: 0, did_not_call: 0 },
    };
    const counts = document.get("counts") as Record<string, unknown> | undefined;
    for (const response of callFeedbackResponseKeys) {
      const count = counts?.[response];
      if (typeof count === "number" && Number.isSafeInteger(count) && count > 0) current.counts[response] += count;
    }
    if (String(document.get("weekStart") ?? "") > current.weekStart) current.weekStart = String(document.get("weekStart"));
    rows.set(contactKey, current);
  }
  return {
    rows: [...rows.values()].sort((left, right) =>
      (right.counts.reached + right.counts.no_answer + right.counts.wrong_number + right.counts.did_not_call) -
      (left.counts.reached + left.counts.no_answer + left.counts.wrong_number + left.counts.did_not_call)),
    limited: documents.length === 5000,
    cutoff,
  };
}

export function receiptExpiry(now: Date) {
  return Timestamp.fromMillis(now.getTime() + 7 * 86_400_000);
}

export async function cleanMobileCallFeedbackReceipts(db: Firestore, now: Date) {
  const expired = db.collection("mobileCallFeedbackReceipts")
    .where("expiresAt", "<=", Timestamp.fromDate(now))
    .limit(400);
  return db.runTransaction(async (transaction) => {
    const records = await transaction.get(expired);
    for (const record of records.docs) transaction.delete(record.ref);
    return records.size;
  });
}