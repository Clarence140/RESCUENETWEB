import { after, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebase } from "../../../lib/firebase";
import { estimateRequestRegion, isSameOrigin } from "../../../lib/website-request";
import { androidRelease } from "../../release";

export async function POST(request: Request) {
  if (!androidRelease) return new NextResponse(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  const version = androidRelease.version;
  if (isSameOrigin(request)) {
    const region = estimateRequestRegion(request);
    after(async () => {
      try {
        const firebase = getFirebase();
        await firebase?.db.collection("apkDownloads").doc(version).set(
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
