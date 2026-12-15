import "server-only";
import { FieldPath, Timestamp, type Firestore } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { adminCookieName, getFirebase, isAdminSession } from "../../../lib/firebase";
import { feedbackReportLines } from "../../../lib/feedback-reports";
import { feedbackTopics, readRegion, readTopic, regions } from "../../feedback-options";
import { PasswordField } from "./password-field";
import { WeeklyFeedback } from "./weekly-feedback";

const pages = {
  Overview: "/cwcadmin",
  Downloads: "/cwcadmin/downloads",
  Feedback: "/cwcadmin/feedback",
} as const;

const headings = {
  Overview: "Overview",
  Downloads: "APK download requests",
  Feedback: "Website feedback",
};

const formatNumber = new Intl.NumberFormat("en-PH");
const formatDate = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});
const pageSize = 25;

type Section = keyof typeof pages;
export type AdminSearchParams = Promise<{ status?: string | string[]; after?: string | string[] }>;
type AdminPageProps = { section: Section; searchParams?: AdminSearchParams };

function SignIn({ status }: { status?: string | string[] }) {
  return (
    <section className="card website-form admin-sign-in">
      <h1>Admin sign-in</h1>
      {status === "invalid" && <p role="alert">Sign-in failed. Check your email and password.</p>}
      {status === "unavailable" && <p role="alert">Sign-in is temporarily unavailable.</p>}
      <form action="/api/admin/session" method="post">
        <label>Email<input type="email" name="email" autoComplete="username" required maxLength={254} /></label>
        <PasswordField />
        <button className="button button-primary">Sign in</button>
      </form>
    </section>
  );
}

async function readDownloads(db: Firestore) {
  const snapshots = await db.collection("apkDownloads").get();
  return snapshots.docs.flatMap((doc) => {
    const requests = doc.get("requests");
    return Number.isSafeInteger(requests) && requests > 0
      ? [{ version: doc.id, requests: requests as number, byRegion: doc.get("byRegion") }]
      : [];
  }).sort((a, b) => b.version.localeCompare(a.version, "en", { numeric: true }));
}

async function Overview({ db }: { db: Firestore }) {
  const [downloads, feedback] = await Promise.allSettled([
    readDownloads(db),
    db.collection("websiteFeedback").count().get(),
  ]);
  const requests = downloads.status === "fulfilled"
    ? downloads.value.reduce((total, item) => total + item.requests, 0)
    : null;
  const messages = feedback.status === "fulfilled" ? feedback.value.data().count : null;

  return (
    <div className="admin-metrics">
      <section className="card admin-panel">
        <h2>APK download requests</h2>
        <p className="admin-metric">{requests === null ? "Unavailable" : formatNumber.format(requests)}</p>
        <Link className="text-link" href={pages.Downloads} prefetch={false}>View downloads</Link>
      </section>
      <section className="card admin-panel">
        <h2>Messages in the feedback inbox</h2>
        <p className="admin-metric">{messages === null ? "Unavailable" : formatNumber.format(messages)}</p>
        <Link className="text-link" href={pages.Feedback} prefetch={false}>View feedback</Link>
      </section>
    </div>
  );
}

async function Downloads({ db }: { db: Firestore }) {
  const versions = await readDownloads(db).catch(() => null);
  if (!versions) return <p className="card admin-panel" role="alert">Download data is temporarily unavailable.</p>;
  if (!versions.length) return <p className="card admin-panel admin-note">No download requests recorded yet.</p>;

  return (
    <>
      <div className="card admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th scope="col">Version</th><th scope="col">Requests</th></tr></thead>
          <tbody>
            {versions.map(({ version, requests }) => (
              <tr key={version}><th scope="row">v{version}</th><td>{formatNumber.format(requests)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="card admin-panel admin-report" aria-labelledby="download-regions">
        <h2 id="download-regions">Requests by region</h2>
        <p className="admin-note">Regions are estimated from the visitor’s network. Earlier requests have no recorded region.</p>
        {versions.map(({ version, requests, byRegion }) => {
          const lines = feedbackReportLines("region", byRegion);
          const earlier = requests - lines.reduce((total, row) => total + row.count, 0);
          return (
            <div key={version}>
              <h3>v{version}</h3>
              <dl className="admin-breakdown">
                {lines.map(({ label, count }) => <div key={label}><dt>{label}</dt><dd>{formatNumber.format(count)}</dd></div>)}
                {earlier > 0 && <div><dt>Earlier requests</dt><dd>{formatNumber.format(earlier)}</dd></div>}
              </dl>
            </div>
          );
        })}
      </section>
    </>
  );
}

async function Feedback({ db, after }: { db: Firestore; after?: string }) {
  const feedback = db.collection("websiteFeedback");
  const recent = feedback.orderBy("receivedAt", "desc").orderBy(FieldPath.documentId(), "desc");
  const entries = await (async () => {
    const cursor = after ? await feedback.doc(after).get() : null;
    return (cursor?.exists ? recent.startAfter(cursor) : recent).limit(pageSize + 1).get();
  })().catch(() => null);
  if (!entries) return <p className="card admin-panel" role="alert">Feedback is temporarily unavailable.</p>;

  const results = entries.docs.slice(0, pageSize);
  const last = results.at(-1);
  const hasMore = entries.docs.length > pageSize;
  return (
    <section className="card admin-panel admin-report" aria-labelledby="feedback-inbox">
      <h2 id="feedback-inbox">Feedback inbox</h2>
      <p className="admin-note">New feedback uses the region estimated from the visitor’s network. Messages expire after seven days and are removed by the daily cleanup.</p>
      {results.length > 0 && <a href="/api/admin/feedback-export?type=messages" className="text-link">Download messages from the last 7 days (CSV)</a>}
      {results.length > 0 ? (
        <ul className="admin-feedback" role="list">
          {results.map((doc) => {
            const timestamp = doc.get("receivedAt");
            const date = timestamp instanceof Timestamp ? timestamp.toDate() : null;
            const topic = readTopic(doc.get("topic"));
            return (
              <li key={doc.id}>
                {date && <time dateTime={date.toISOString()}>{formatDate.format(date)}</time>}
                <p className="admin-note">{regions[readRegion(doc.get("region"))]}{topic !== "unknown" && ` · ${feedbackTopics[topic][0]}`}</p>
                <p lang={doc.get("language") === "fil" ? "fil" : "en"}>{String(doc.get("message") ?? "")}</p>
              </li>
            );
          })}
        </ul>
      ) : <p className="admin-note">{after ? "No more feedback." : "No feedback received yet."}</p>}
      {(after || hasMore) && (
        <nav className="admin-pagination" aria-label="Feedback pages">
          {after && <Link href={pages.Feedback} className="text-link" prefetch={false}>Newest feedback</Link>}
          {hasMore && last && (
            <Link href={`${pages.Feedback}?after=${last.id}`} className="text-link" prefetch={false}>Older feedback</Link>
          )}
        </nav>
      )}
    </section>
  );
}

async function Dashboard({ section, searchParams }: AdminPageProps) {
  const [session, filters] = await Promise.all([cookies(), searchParams]);
  if (!await isAdminSession(session.get(adminCookieName)?.value)) {
    if (section !== "Overview") redirect(pages.Overview);
    return <SignIn status={filters?.status} />;
  }

  const cursor = filters?.after;
  const after = typeof cursor === "string" && /^[a-zA-Z0-9]{20}$/.test(cursor) ? cursor : undefined;
  if (section === "Overview" && after) redirect(`${pages.Feedback}?after=${after}`);

  const db = getFirebase()?.db;
  return (
    <div className="admin-shell">
      <aside className="card admin-sidebar">
        <p className="admin-sidebar-title">RescueNet admin</p>
        <nav aria-label="Admin">
          {Object.entries(pages).map(([label, href]) => (
            <Link key={href} href={href} prefetch={false} aria-current={label === section ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <form action="/api/admin/logout" method="post">
          <button className="button button-secondary">Sign out</button>
        </form>
      </aside>
      <section className="admin-content" aria-labelledby="admin-title">
        <header className="admin-heading">
          <h1 id="admin-title">{headings[section]}</h1>
          {section === "Downloads" && <p>Requests through the website’s download button, including repeat requests.</p>}
        </header>
        {db ? (
          <Suspense fallback={<p role="status">Loading data…</p>}>
            {section === "Overview" && <Overview db={db} />}
            {section === "Downloads" && <Downloads db={db} />}
            {section === "Feedback" && <><WeeklyFeedback db={db} /><Feedback db={db} after={after} /></>}
          </Suspense>
        ) : <p className="card admin-panel" role="alert">Dashboard data is temporarily unavailable.</p>}
      </section>
    </div>
  );
}

export function AdminPage(props: AdminPageProps) {
  return (
    <Suspense fallback={<p role="status">Loading admin page…</p>}>
      <Dashboard {...props} />
    </Suspense>
  );
}
