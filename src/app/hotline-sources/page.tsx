import type { Metadata } from "next";
import { emergencySource, PageHeading } from "../content";
import { Icon } from "../icons";
import { Directory } from "./directory";
import snapshot from "./snapshot.json";

export const metadata: Metadata = { title: "Hotline Sources" };

export default function HotlineSources() {
  return (
    <div className="container interior">
      <PageHeading title="Hotline Sources" description="Look up RescueNet’s published references by location and emergency service. Availability and routing vary by area." />
      <aside className="card national-reference" aria-labelledby="national-reference">
        <span className="icon-box"><Icon name="phone" /></span>
        <div><h2 id="national-reference">Unified 911</h2><p>National emergency hotline for police, fire, medical, and other emergency services.</p></div>
        <a className="text-link" href={emergencySource}>DILG reference <Icon name="external" size={17} /></a>
      </aside>
      <Directory areas={snapshot.areas} records={snapshot.records} pending={!snapshot.approved} />
    </div>
  );
}
