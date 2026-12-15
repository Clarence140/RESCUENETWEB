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
  const host = request.headers.get("host");
  if (!host) return false;
  const protocol = process.env.VERCEL === "1" ? "https:" : new URL(request.url).protocol;
  return request.headers.get("origin") === `${protocol}//${host}`;
}

export async function readForm(request: Request) {
  const contentType = request.headers.get("content-type");
  if (!contentType?.startsWith("application/x-www-form-urlencoded")) return null;
  if (Number(request.headers.get("content-length")) > 12288) return null;
  const body = await request.text();
  return body.length <= 12288 ? new URLSearchParams(body) : null;
}

export function redirectAfterPost(path: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "private, no-store" },
  });
}
