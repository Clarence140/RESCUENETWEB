import Link from "next/link";
import { SiteLayout } from "./site-layout";

export const metadata = { title: "Page not found | RescueNet Philippines" };

export default function GlobalNotFound() {
  return (
    <SiteLayout language="en">
      <div className="container interior not-found-page">
        <p className="not-found-code">404</p>
        <h1>Page not found</h1>
        <p className="not-found-description">This page may have moved or the address may be incorrect.</p>
        <p className="not-found-description" lang="fil">Hindi makita ang pahina. Posibleng nalipat ito o mali ang link.</p>
        <div className="not-found-actions">
          <Link className="button button-primary" href="/">Back to home</Link>
          <Link className="button button-secondary" href="/fil" lang="fil" hrefLang="fil">Bumalik sa Home</Link>
        </div>
      </div>
    </SiteLayout>
  );
}
