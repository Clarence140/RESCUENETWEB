import "server-only";
import { NextResponse } from "next/server";
import { readRegion } from "../app/feedback-options";

export function estimateRequestRegion(request: Request) {
  if (process.env.VERCEL !== "1") return "unknown";
  const country = request.headers.get("x-vercel-ip-country");
  if (country === "PH") return readRegion(request.headers.get("x-vercel-ip-country-region"));
  return country && /^[A-Z]{2}$/.test(country) ? "outside" : "unknown";
}

export function isSameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const host = request.headers.get("host");
  if (!host) return false;
  const protocol = process.env.VERCEL === "1" ? "https:" : new URL(request.url).protocol;
  return request.headers.get("origin") === `${protocol}//${host}`;
}

export async function readForm(request: Request) {
  const maxBytes = 12_288;
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/x-www-form-urlencoded" || !request.body) return null;
  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > maxBytes)) return null;

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => {});
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    return new URLSearchParams(body + decoder.decode());
  } catch {
    void reader.cancel().catch(() => {});
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function redirectAfterPost(path: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "private, no-store" },
  });
}
