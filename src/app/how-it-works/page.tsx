import type { Metadata } from "next";
import { EmergencyStrip, PageHeading, SourcesLink, Steps } from "../content";
import { Icon } from "../icons";

export const metadata: Metadata = { title: "How it works" };

export default function HowItWorks() {
  return (
    <div className="container interior">
      <PageHeading title="How it works" description="Choose your area, select a service, and review the contact card in RescueNet." />
      <Steps />
      <section className="details-grid" aria-labelledby="using-rescuenet">
        <h2 id="using-rescuenet">Using RescueNet</h2>
        <article className="card detail-card"><span className="icon-box"><Icon name="pin" /></span><h3>Location and Nearby District</h3><p>With permission, RescueNet can suggest a supported place from your device location. You can change it manually. If a district is needed, choose it yourself. When Nearby District appears, expand it to see contacts in nearby districts and check their coverage.</p></article>
        <article className="card detail-card"><span className="icon-box"><Icon name="road" /></span><h3>Roadside emergency</h3><p>Choose Public Road or Highway, or Toll Expressway when available. Then choose the situation to see the relevant contacts and safety guide. Check the road or operator on each card before calling.</p></article>
        <article className="card detail-card"><span className="icon-box"><Icon name="phone" /></span><h3>Calls and location sharing</h3><p>Opening a contact card’s call action takes you to the phone app. Place the call yourself and wait for an answer. Calls depend on your phone and network. In Tools, Share Location lets you choose where and with whom to share your location.</p></article>
        <article className="card detail-card"><span className="icon-box"><Icon name="sound" /></span><h3>Panic Alarm</h3><p>The alarm repeats a sound to get the attention of people nearby. Choose Sound 1, Sound 2, or Sound 3. You can also record up to 10 seconds or import an MP3, M4A, or WAV up to 15 seconds and 5 MB. Your custom sound stays on the phone. The alarm never calls or messages responders.</p></article>
      </section>
      <div className="notice"><Icon name="shield" /><div><h2>Independent emergency reference</h2><p>RescueNet provides contacts and safety guides. It cannot dispatch responders, monitor your emergency, or confirm that a call or message was received.</p><p lang="tl">Sa agarang emerhensiya, direktang tumawag sa 911 o sa angkop na lokal na responder.</p><SourcesLink /></div></div>
      <EmergencyStrip />
    </div>
  );
}
