import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading, SourcesLink } from "../content";
import { Icon } from "../icons";
import { displayReleaseDate, release } from "../release";

export const metadata: Metadata = { title: "Download" };

export default function Download() {
  return (
    <div className="container interior">
      <PageHeading title="Download RescueNet" description="Get the Android app for emergency contact information and safety guides in supported areas of Luzon." />
      <div className="download-grid">
        <section className="card download-card">
          <span className="icon-box"><Icon name="download" /></span>
          <h2>RescueNet for Android</h2>
          {release ? <>
            <dl className="release-details">
              <dt>Version</dt><dd>{release.version}</dd>
              <dt>Release date</dt><dd><time dateTime={release.date}>{displayReleaseDate(release.date)}</time></dd>
              <dt>File size</dt><dd>{release.fileSize}</dd>
              <dt>Supported devices</dt><dd>{release.devices}</dd>
              {release.sha256 && <><dt>SHA-256</dt><dd><code>{release.sha256}</code></dd></>}
            </dl>
            <a className="button button-primary" href={release.url} download><Icon name="download" /> Download APK</a>
          </> : <>
            <p>The Android download will be available after release approval.</p>
            <p lang="tl">Mada-download ang app kapag aprubado na ang release.</p>
          </>}
          <Link href="/updates" className="text-link">View release updates <Icon name="arrow" size={17} /></Link>
        </section>
        <section className="card detail-card">
          <span className="icon-box"><Icon name="shield" /></span>
          <h2>Installing the app</h2>
          <ol className="install-list">
            <li>Once the release is available, check the device requirements and download the APK from this page.</li>
            <li>Open the downloaded file and follow Android’s installation prompts.</li>
            <li>Launch RescueNet, choose a language, review the first-run information, and select your area.</li>
          </ol>
        </section>
      </div>
      <div className="notice"><Icon name="book" /><div><h2>Looking for hotline references?</h2><p>See the published sources for emergency contacts and their service coverage.</p><SourcesLink /></div></div>
    </div>
  );
}
