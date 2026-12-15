import "server-only";
import { Timestamp, type Firestore } from "firebase-admin/firestore";
import Link from "next/link";
import {
  feedbackCursor, feedbackFilters, feedbackInboxHref, feedbackInboxPath, feedbackPageSizes,
  feedbackPeriods, readFeedbackInbox,
} from "../../../lib/feedback-inbox";
import { feedbackTopics, readRegion, readTopic, regions } from "../../feedback-options";

const formatDate = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});
const regionOptions = Object.entries(regions).sort(([, left], [, right]) => left.localeCompare(right));

export async function FeedbackInbox({ db, filters }: { db: Firestore; filters: ReturnType<typeof feedbackFilters> }) {
  const inbox = await readFeedbackInbox(db, filters).catch(() => null);
  const results = inbox?.results ?? [];
  const first = feedbackCursor(results[0]);
  const last = feedbackCursor(results.at(-1));
  const filtered = !!filters.region || filters.period !== "7";
  const hasCursor = !!(filters.before || filters.after);

  return (
    <section className="card admin-panel admin-report admin-inbox" id="feedback-inbox" aria-labelledby="feedback-inbox-title">
      <div className="admin-panel-heading">
        <h2 id="feedback-inbox-title">Feedback inbox</h2>
        <a href="/api/admin/feedback-export?type=messages" className="text-link">Download last 7 days (CSV)</a>
      </div>
      <p className="admin-note">Regions are estimated from the visitor’s network. Messages expire after seven days.</p>
      <form key={feedbackInboxHref(filters)} className="admin-inbox-filters" action={`${feedbackInboxPath}#feedback-inbox`}>
        <label>
          Region
          <select name="region" defaultValue={filters.region}>
            <option value="">All regions</option>
            {regionOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>
          Date range
          <select name="period" defaultValue={filters.period}>
            <option value="today">{feedbackPeriods.today}</option>
            <option value="3">{feedbackPeriods["3"]}</option>
            <option value="7">{feedbackPeriods["7"]}</option>
          </select>
        </label>
        <label>
          Per page
          <select name="size" defaultValue={filters.size}>
            {feedbackPageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
        <div className="admin-filter-actions">
          <button className="button button-primary">Apply filters</button>
          {filtered && <Link className="text-link" href={feedbackInboxHref({ ...filters, region: "", period: "7" })} prefetch={false}>Clear</Link>}
        </div>
      </form>
      {!inbox ? <p className="admin-inbox-empty" role="alert">Feedback is temporarily unavailable.</p>
        : results.length === 0 ? (
          <div className="admin-inbox-empty">
            <p>{hasCursor ? "No messages on this page." : filtered ? "No feedback matches these filters." : "No feedback in the last seven days."}</p>
            {hasCursor && <Link className="text-link" href={feedbackInboxHref(filters)} prefetch={false}>Back to newest</Link>}
          </div>
        ) : (
          <>
            <ul className="admin-feedback" role="list">
              {results.map((doc) => {
                const timestamp = doc.get("receivedAt");
                const date = timestamp instanceof Timestamp ? timestamp.toDate() : null;
                const topic = readTopic(doc.get("topic"));
                return (
                  <li key={doc.id}>
                    <div className="admin-feedback-meta">
                      <p>{regions[readRegion(doc.get("region"))]}{topic !== "unknown" && ` · ${feedbackTopics[topic][0]}`}</p>
                      {date && <time dateTime={date.toISOString()}>{formatDate.format(date)}</time>}
                    </div>
                    <p className="admin-feedback-message" lang={doc.get("language") === "fil" ? "fil" : "en"}>
                      {String(doc.get("message") ?? "")}
                    </p>
                  </li>
                );
              })}
            </ul>
            <div className="admin-inbox-footer">
              <p className="admin-note">{results.length} {results.length === 1 ? "message" : "messages"} on this page</p>
              {(inbox.hasNewer || inbox.hasOlder) && (
                <nav className="admin-pagination" aria-label="Feedback pages">
                  {inbox.hasNewer && first && <Link href={feedbackInboxHref(filters, "before", first)} className="button button-secondary" prefetch={false}>Previous</Link>}
                  {inbox.hasOlder && last && <Link href={feedbackInboxHref(filters, "after", last)} className="button button-secondary" prefetch={false}>Next</Link>}
                </nav>
              )}
            </div>
          </>
        )}
    </section>
  );
}
