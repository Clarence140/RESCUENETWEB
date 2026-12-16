import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { Timestamp, type DocumentSnapshot } from "firebase-admin/firestore";

// Existing collection and expiry field are also used by the daily cleanup.
export const requestLimitsCollection = "feedbackLimits";

export function requestLimitKey(request: Request, scope: string) {
  const secret = process.env.FEEDBACK_RATE_SECRET;
  if (!secret || secret.length < 32) return null;
  const ip = process.env.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.trim() ?? ""
    : process.env.NODE_ENV === "development" ? "127.0.0.1" : "";
  const version = isIP(ip);
  if (!version || ip.includes("%")) return null;

  let network = ip;
  if (version === 6) {
    const canonical = new URL(`http://[${ip}]`).hostname.slice(1, -1);
    const mapped = /^::ffff:([\da-f]+):([\da-f]+)$/.exec(canonical);
    if (mapped) {
      network = mapped.slice(1).flatMap((part) => {
        const word = Number.parseInt(part, 16);
        return [word >> 8, word & 255];
      }).join(".");
    } else {
      const [left, right] = canonical.split("::");
      const words = left ? left.split(":") : [];
      const tail = right ? right.split(":") : [];
      const expanded = right === undefined ? words : [...words, ...Array<string>(8 - words.length - tail.length).fill("0"), ...tail];
      network = `${expanded.slice(0, 4).join(":")}::/64`;
    }
  }
  return createHmac("sha256", secret).update(`${scope}|${network}`).digest("hex");
}

export function recentRequests(record: DocumentSnapshot, now: number, windowMs: number): number[] {
  const history = record.get("acceptedAt");
  return Array.isArray(history)
    ? history.filter((time): time is number => typeof time === "number" && Number.isFinite(time) && time > now - windowMs)
    : [];
}

export function recordRequest(recent: number[], now: number, windowMs: number) {
  const acceptedAt = [...recent, now];
  return { acceptedAt, expiresAt: Timestamp.fromMillis(Math.max(...acceptedAt) + windowMs) };
}
