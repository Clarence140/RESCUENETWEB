import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { readAdminSession } from "../../../lib/admin-session";
import { adminCookieName } from "../../../lib/firebase";
import { feedbackFilters, feedbackInboxPath, type FeedbackSearch } from "../../../lib/feedback-inbox";
import { feedbackReportLines } from "../../../lib/feedback-reports";
import { FeedbackInbox } from "./feedback-inbox";
import { PasswordField } from "./password-field";
import { AdminSessionControls } from "./session-controls";
import { WeeklyFeedback } from "./weekly-feedback";
import { CallFeedbackReport } from "./call-feedback-report";

const pages = {
  Overview: "/cwcadmin",
  Downloads: "/cwcadmin/downloads",
  Feedback: feedbackInboxPath,
  "Call feedback": "/cwcadmin/call-feedback",
} as const;

const headings = {
  Overview: "Overview",
  Downloads: "APK download requests",
  Feedback: "Website feedback",
  "Call feedback": "Mobile call feedback",
};

const formatNumber = new Intl.NumberFormat("en-PH");
type Section = keyof typeof pages;
export type AdminSearchParams = Promise<FeedbackSearch>;
type AdminPageProps = { section: Section; searchParams?: AdminSearchParams };

function SignIn({ status }: { status?: string | string[] }) {
  return (
    <section className="card website-form admin-sign-in">
      <h1>Admin sign-in</h1>
      {status === "invalid" && <p role="alert">Sign-in failed. Check your email and password.</p>}
      {status === "limited" && <p role="alert">Too many sign-in attempts from this connection. Try again in up to 15 minutes.</p>}
      {status === "unavailable" && <p role="alert">Sign-in is temporarily unavailable.</p>}
      {status === "signed-out" && <p role="status">You’ve signed out.</p>}
      {status === "signed-out-local" && <p role="status">You’ve signed out on this browser. The server could not close the session early.</p>}
      {status === "expired" && <p role="status">Your admin session ended. Sign in again to continue.</p>}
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

async function Dashboard({ section, searchParams }: AdminPageProps) {
  const [session, filters] = await Promise.all([cookies(), searchParams]);
  const cookie = session.get(adminCookieName)?.value;
  const active = await readAdminSession(cookie).catch(() => null);
  if (!active) {
    const status = filters?.status ?? (cookie ? "expired" : undefined);
    if (section !== "Overview") redirect(cookie ? `${pages.Overview}?status=expired` : pages.Overview);
    return <SignIn status={status} />;
  }

  const cursor = filters?.after;
  const after = typeof cursor === "string" && /^[a-zA-Z0-9]{20}$/.test(cursor) ? cursor : undefined;
  if (section === "Overview" && after) redirect(`${pages.Feedback}?after=${after}`);

  const { db, remainingMs } = active;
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
        <AdminSessionControls remainingMs={remainingMs} />
      </aside>
      <section className="admin-content" aria-labelledby="admin-title">
        <header className="admin-heading">
          <h1 id="admin-title">{headings[section]}</h1>
          {section === "Downloads" && <p>Requests through the website’s download button, including repeat requests.</p>}
        </header>
        <Suspense fallback={<p role="status">Loading data…</p>}>
          {section === "Overview" && <Overview db={db} />}
          {section === "Downloads" && <Downloads db={db} />}
          {section === "Feedback" && <><FeedbackInbox db={db} filters={feedbackFilters(filters)} /><WeeklyFeedback db={db} /></>}
          {section === "Call feedback" && <CallFeedbackReport db={db} search={filters ?? {}} />}
        </Suspense>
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
