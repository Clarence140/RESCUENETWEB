import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "../content";
import { Icon } from "../icons";
import { displayReleaseDate, release } from "../release";

export const metadata: Metadata = { title: "Updates" };

export default function Updates() {
  return (
    <div className="container interior">
      <PageHeading title="Release updates" description="Follow the official Android release and read the release notes as they become available." />
      <section className="card download-card update-card">
        <span className="icon-box"><Icon name="clock" /></span>
        {release?.notes?.length ? <>
          <h2>RescueNet {release.version}</h2>
          <time dateTime={release.date}>{displayReleaseDate(release.date)}</time>
          <ul className="install-list">{release.notes.map((note) => <li key={note}>{note}</li>)}</ul>
        </> : <><h2>No release notes yet</h2><p>Approved release notes will appear here when they’re available.</p></>}
        <Link href="/download" className="text-link">Check Android availability <Icon name="arrow" size={17} /></Link>
      </section>
    </div>
  );
}
