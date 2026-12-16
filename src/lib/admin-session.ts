import "server-only";
import { createHash } from "node:crypto";
import { Timestamp, type Firestore } from "firebase-admin/firestore";
import { adminSessionMs, verifyAdminSession } from "./firebase";

const sessionCollection = "websiteAdminSessions";
const idleMs = 15 * 60 * 1000;

function sessionRecord(db: Firestore, value: string) {
  const id = createHash("sha256").update(value).digest("hex");
  return db.collection(sessionCollection).doc(id);
}

function sessionDeadline(expires: unknown, absolute: unknown) {
  return expires instanceof Timestamp && absolute instanceof Timestamp
    ? Math.min(expires.toMillis(), absolute.toMillis())
    : 0;
}

export async function startAdminSession(db: Firestore, value: string, now = Date.now()) {
  await sessionRecord(db, value).set({
    expiresAt: Timestamp.fromMillis(now + idleMs),
    absoluteExpiresAt: Timestamp.fromMillis(now + adminSessionMs),
  });
}

export async function readAdminSession(value?: string, renew = false) {
  if (!value) return null;
  const db = await verifyAdminSession(value);
  if (!db) return null;
  const ref = sessionRecord(db, value);

  if (renew) {
    return db.runTransaction(async (transaction) => {
      const record = await transaction.get(ref);
      const now = Date.now();
      const absolute = record.get("absoluteExpiresAt");
      if (!(absolute instanceof Timestamp) || sessionDeadline(record.get("expiresAt"), absolute) <= now) return null;

      const next = Math.min(now + idleMs, absolute.toMillis());
      transaction.update(ref, { expiresAt: Timestamp.fromMillis(next) });
      return { db, remainingMs: next - now };
    });
  }

  const record = await ref.get();
  const remainingMs = sessionDeadline(record.get("expiresAt"), record.get("absoluteExpiresAt")) - Date.now();
  return remainingMs > 0 ? { db, remainingMs } : null;
}

export async function endAdminSession(db: Firestore, value: string) {
  await sessionRecord(db, value).delete();
}

export async function cleanUpAdminSessions(db: Firestore, now: Date) {
  const expired = db.collection(sessionCollection).where("expiresAt", "<=", Timestamp.fromDate(now)).limit(100);
  return db.runTransaction(async (transaction) => {
    const records = await transaction.get(expired);
    for (const record of records.docs) transaction.delete(record.ref);
    return records.size;
  });
}
