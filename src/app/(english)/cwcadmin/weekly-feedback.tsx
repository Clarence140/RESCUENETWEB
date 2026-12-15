import "server-only";
import { FieldPath, type Firestore } from "firebase-admin/firestore";
import { feedbackReportLines, feedbackSummaries } from "../../../lib/feedback-reports";

export async function WeeklyFeedback({ db }: { db: Firestore }) {
  const summaries = await db.collection(feedbackSummaries).orderBy(FieldPath.documentId(), "desc").limit(8).get().catch(() => null);

  return (
    <section className="card admin-panel admin-report" aria-labelledby="weekly-reports">
      <h2 id="weekly-reports">Weekly summaries</h2>
      <p className="admin-note">Counts by region and topic are kept after individual messages expire. Weeks start on Mondays in Philippine time.</p>
      {summaries === null ? <p role="alert">Weekly summaries are temporarily unavailable.</p>
        : summaries.empty ? <p className="admin-note">No weekly summaries yet.</p>
          : summaries.docs.map((doc) => (
            <details key={doc.id}>
              <summary>Week of {doc.id} · {doc.get("total")} submissions</summary>
              <div className="admin-metrics">
                {(["region", "topic"] as const).map((group) => (
                  <div key={group}>
                    <h3>{group === "region" ? "By region" : "By topic"}</h3>
                    <dl className="admin-breakdown">
                      {feedbackReportLines(group, doc.get(group === "region" ? "byRegion" : "byTopic")).map(({ label, count }) => (
                        <div key={label}><dt>{label}</dt><dd>{count}</dd></div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </details>
          ))}
      {summaries && !summaries.empty && <a href="/api/admin/feedback-export" className="text-link">Download all summaries (CSV)</a>}
    </section>
  );
}
