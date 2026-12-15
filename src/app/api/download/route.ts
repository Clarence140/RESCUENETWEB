import { after, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebase } from "../../../lib/firebase";
import { estimateRequestRegion, isSameOrigin } from "../../../lib/website-request";
import { androidRelease } from "../../release";

export async function POST(request: Request) {
  if (isSameOrigin(request)) {
    const region = estimateRequestRegion(request);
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
