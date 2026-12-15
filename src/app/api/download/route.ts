import { after, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebase } from "../../../lib/firebase";
import { isSameOrigin } from "../../../lib/website-request";
import { readRegion } from "../../feedback-options";
import { androidRelease } from "../../release";

export async function POST(request: Request) {
  if (isSameOrigin(request)) {
    const country = process.env.VERCEL === "1" ? request.headers.get("x-vercel-ip-country") : null;
    const region = country === "PH"
      ? readRegion(request.headers.get("x-vercel-ip-country-region"))
      : country && /^[A-Z]{2}$/.test(country) ? "outside" : "unknown";
    after(async () => {
      try {
        const firebase = getFirebase();
        await firebase?.db.collection("apkDownloads").doc(androidRelease.version).set(
          { requests: FieldValue.increment(1), byRegion: { [region]: FieldValue.increment(1) } },
          { merge: true },
        );
      } catch {
        console.warn("Unable to record a RescueNet download request.");
      }
    });
  }
  return NextResponse.redirect(androidRelease.url, { status: 303, headers: { "Cache-Control": "no-store" } });
}
