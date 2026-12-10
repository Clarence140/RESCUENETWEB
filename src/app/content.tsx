import Link from "next/link";
import { Icon } from "./icons";
import type { IconName } from "./icons";

export const emergencySource = "https://ncr.dilg.gov.ph/dilg-leads-nationwide-campaign-for-unified-911-emergency-hotline/";

export const steps: { icon: IconName; title: string; text: string }[] = [
  { icon: "pin", title: "Choose your location", text: "Pick an area manually or refresh your location for a suggestion. Confirm your district when prompted." },
  { icon: "list", title: "Select a service", text: "Choose the kind of help you need, such as fire, rescue, or medical emergency." },
  { icon: "phone", title: "Review the contact", text: "Check the number and service coverage before opening your phone app to place the call." },
];

export function Steps() {
  return (
    <ol className="step-grid">
      {steps.map(({ icon, title, text }, index) => (
        <li key={title} className="card step-card">
          <div className="step-top"><span className="icon-box"><Icon name={icon} /></span><span className="step-number" aria-hidden="true">0{index + 1}</span></div>
          <h3>{title}</h3><p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

export function EmergencyStrip() {
  return (
    <aside className="emergency-strip" aria-label="Immediate emergencies">
      <span className="icon-box"><Icon name="phone" /></span>
      <div><strong>Need immediate help?</strong><p>Call 911 or the appropriate local responder directly.</p></div>
      <a className="emergency-call" href="tel:911">Call 911 <Icon name="arrow" size={17} /></a>
    </aside>
  );
}

export function PageHeading({ title, description }: { title: string; description: string }) {
  return <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>;
}

export function SourcesLink() {
  return <Link href="/hotline-sources" className="text-link">Explore Hotline Sources <Icon name="arrow" size={17} /></Link>;
}
