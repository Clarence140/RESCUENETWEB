import type { Metadata } from "next";
import { PageHeading } from "../content";
import { Icon } from "../icons";
import { Directory } from "./directory";
import snapshot from "./snapshot.json";

export const metadata: Metadata = { title: "Hotline Sources" };

export default function HotlineSources() {
  return (
    <div className="container interior">
      <PageHeading title="Hotline Sources" description="Look up RescueNet’s published references by location and emergency service. Availability and routing vary by area." />
      <aside className="card national-reference" aria-labelledby="source-period">
        <span className="icon-box"><Icon name="book" /></span>
        <div><h2 id="source-period">Online sources reviewed for 2025–2026</h2><p>Each number links to the latest public source we could check for that entry. Publication dates are shown when the publisher provides one. Link checks confirm what the source publishes. The phone lines were not called.</p><p lang="tl">Mga sangguniang available online lamang ang kasama. May mga lugar at serbisyong wala pang mapatunayang numero mula sa mga sangguniang ito.</p></div>
      </aside>
      <Directory areas={snapshot.areas} records={snapshot.records} />
    </div>
  );
}
