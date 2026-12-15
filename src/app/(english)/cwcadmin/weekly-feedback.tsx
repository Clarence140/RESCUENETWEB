import "server-only";
import { FieldPath, type Firestore } from "firebase-admin/firestore";
import { feedbackReportLines, feedbackSummaries } from "../../../lib/feedback-reports";

export async function WeeklyFeedback({ db }: { db: Firestore }) {
  const summaries = await db.collection(feedbackSummaries).orderBy(FieldPath.documentId(), "desc").limit(8).get().catch(() => null);

  return (
    <section className="card admin-panel admin-report" aria-labelledby="weekly-reports">
      <div className="admin-panel-heading">
        <h2 id="weekly-reports">Weekly summaries</h2>
        {summaries && !summaries.empty && <a href="/api/admin/feedback-export" className="text-link">Download all summaries (CSV)</a>}
      </div>
      <p className="admin-note">Regional totals are kept after individual messages expire. Weeks start on Mondays in Philippine time.</p>
      {summaries === null ? <p role="alert">Weekly summaries are temporarily unavailable.</p>
        : summaries.empty ? <p className="admin-note">No weekly summaries yet.</p>
          : summaries.docs.map((doc) => {
            const groups = [
              { heading: "By region", rows: feedbackReportLines("region", doc.get("byRegion")) },
              { heading: "Previously selected topics", rows: feedbackReportLines("topic", doc.get("byTopic")) },
            ].filter(({ rows }) => rows.length);
            return (
              <details key={doc.id}>
                <summary>Week of {doc.id} · {doc.get("total")} submissions</summary>
                <div className="admin-metrics">
                  {groups.map(({ heading, rows }) => (
                    <div key={heading}>
                      <h3>{heading}</h3>
                      <dl className="admin-breakdown">
                        {rows.map(({ label, count }) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}
                      </dl>
                    </div>
                  ))}
                </div>
              </details>
            );
          })}
    </section>
  );
}
