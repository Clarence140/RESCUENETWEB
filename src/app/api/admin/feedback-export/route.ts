import { FieldPath, Timestamp, type Firestore } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import { feedbackTopics, readRegion, readTopic, regions } from "../../../feedback-options";
import { readAdminSession } from "../../../../lib/admin-session";
import { adminCookieName } from "../../../../lib/firebase";
import { feedbackReportLines, feedbackSummaries } from "../../../../lib/feedback-reports";

function csvCell(value: unknown) {
  const text = String(value ?? "");
  // Spreadsheet applications can execute user-entered formulas even in quoted CSV cells.
  const safe = /^(?:\s*[=+\-@＝＋－＠]|[\t\r\n])/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

async function weeklyRows(db: Firestore) {
  const summaries = await db.collection(feedbackSummaries).orderBy(FieldPath.documentId(), "desc").get();
  return [
    ["Week starting (Asia/Manila)", "Group", "Label", "Submissions"],
    ...summaries.docs.flatMap((doc) => [
      [doc.id, "Total", "All feedback", doc.get("total")],
      ...feedbackReportLines("region", doc.get("byRegion")).map(({ label, count }) => [doc.id, "Region", label, count]),
      ...feedbackReportLines("topic", doc.get("byTopic")).map(({ label, count }) => [doc.id, "Topic", label, count]),
    ]),
  ];
}

async function currentRows(db: Firestore) {
  const cutoff = Timestamp.fromMillis(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const entries = await db.collection("websiteFeedback").where("receivedAt", ">", cutoff).orderBy("receivedAt", "desc").get();
  return [
    ["Received at (UTC)", "Region", "Topic", "Language", "Message"],
    ...entries.docs.map((doc) => {
      const timestamp = doc.get("receivedAt");
      const topic = readTopic(doc.get("topic"));
      return [
        timestamp instanceof Timestamp ? timestamp.toDate().toISOString() : "",
        regions[readRegion(doc.get("region"))],
        topic === "unknown" ? "" : feedbackTopics[topic][0],
        doc.get("language"),
        doc.get("message"),
      ];
    }),
  ];
}

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  const value = (await cookies()).get(adminCookieName)?.value;
  try {
    const session = await readAdminSession(value);
    if (session) {
      const current = new URL(request.url).searchParams.get("type") === "messages";
      const rows = await (current ? currentRows(session.db) : weeklyRows(session.db));
      const filename = current ? "rescuenet-feedback-messages.csv" : "rescuenet-feedback-weekly.csv";
      const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
      return new Response(`\uFEFF${csv}\r\n`, {
        headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"` },
      });
    }
    return new Response(null, { status: 401, headers });
  } catch {
    console.error("RescueNet feedback export failed.");
  }
  return new Response(null, { status: 503, headers });
}
