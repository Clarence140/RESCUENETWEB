import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { FieldPath, Timestamp } from "firebase-admin/firestore";
import { adminCookieName, getFirebase, isAdminSession } from "../../../lib/firebase";
import { androidRelease } from "../../release";

export const metadata: Metadata = {
  title: "RescueNet admin",
  robots: { index: false, follow: false },
};

type Filters = Promise<{ status?: string; after?: string }>;

function SignIn({ status }: { status?: string }) {
  return (
    <section className="card website-form">
      <h1>Admin sign-in</h1>
      {status === "invalid" && <p role="alert">Sign-in failed. Check your email and password.</p>}
      {status === "unavailable" && <p role="alert">Sign-in is temporarily unavailable.</p>}
      <form action="/api/admin/session" method="post">
        <label>Email<input type="email" name="email" autoComplete="username" required maxLength={254} /></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={256} /></label>
        <button className="button button-primary">Sign in</button>
      </form>
    </section>
  );
}

async function AdminContent({ searchParams }: { searchParams: Filters }) {
  const { status, after } = await searchParams;
  const session = (await cookies()).get(adminCookieName)?.value;
  if (!await isAdminSession(session)) return <SignIn status={status} />;

  const firebase = getFirebase();
  if (!firebase) return <p role="alert">The dashboard is temporarily unavailable.</p>;
  const feedback = firebase.db.collection("websiteFeedback");
  const recent = feedback.orderBy("receivedAt", "desc").orderBy(FieldPath.documentId(), "desc");
  let entries;
  let downloads;
  try {
    const cursor = typeof after === "string" && /^[a-zA-Z0-9]{20}$/.test(after) ? await feedback.doc(after).get() : null;
    [downloads, entries] = await Promise.all([
      firebase.db.collection("apkDownloads").get(),
      (cursor?.exists ? recent.startAfter(cursor) : recent).limit(26).get(),
    ]);
  } catch {
    return <p role="alert">Dashboard data is temporarily unavailable.</p>;
  }
  const results = entries.docs.slice(0, 25);
  const versions = new Map(downloads.docs.map((doc) => [doc.id, Number(doc.get("requests") ?? 0)]));
  if (!versions.has(androidRelease.version)) versions.set(androidRelease.version, 0);
  const formatDate = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });

  return (
    <>
      <div className="admin-heading">
        <h1>Website dashboard</h1>
        <form action="/api/admin/logout" method="post"><button className="button button-secondary">Sign out</button></form>
      </div>
      <section className="card website-form">
        <h2>APK download requests</h2>
        <p>Requests through the website download button, including repeat requests.</p>
        <dl className="admin-downloads">
          {[...versions].sort(([a], [b]) => b.localeCompare(a, "en", { numeric: true })).map(([version, count]) => (
            <div key={version}><dt>v{version}</dt><dd>{count.toLocaleString("en-PH")}</dd></div>
          ))}
        </dl>
      </section>
      <section className="card website-form">
        <h2>Website feedback</h2>
        {results.length ? (
          <ul className="admin-feedback" role="list">
            {results.map((doc) => {
              const date = doc.get("receivedAt");
              return <li key={doc.id}>
                {date instanceof Timestamp && <time dateTime={date.toDate().toISOString()}>{formatDate.format(date.toDate())}</time>}
                <p lang={doc.get("language") === "fil" ? "fil" : "en"}>{String(doc.get("message") ?? "")}</p>
              </li>;
            })}
          </ul>
        ) : <p>No feedback yet.</p>}
        {entries.docs.length > 25 && <Link href={`/cwcadmin?after=${results.at(-1)?.id}`} className="text-link">Older feedback</Link>}
        {after && <Link href="/cwcadmin" className="text-link">Newest feedback</Link>}
      </section>
    </>
  );
}

export default function AdminPage({ searchParams }: { searchParams: Filters }) {
  return (
    <div className="container interior release-page admin-page">
      <Suspense fallback={<p>Loading admin page…</p>}>
        <AdminContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
