import Image from "next/image";
import Link from "next/link";
import rescueNetLogo from "./rescuenet-logo.png";
import { EmergencyStrip, SourcesLink, Steps } from "./content";
import { Icon } from "./icons";
import { release } from "./release";

export default function Home() {
  return (
    <>
      <section className="container hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><Icon name="pin" size={15} /> Emergency reference for Luzon</p>
          <h1 id="hero-title">Find the right<br className="hero-break" /> <span>emergency contact.</span></h1>
          <p className="hero-description">RescueNet is an independent Android app for finding emergency hotlines and safety guides in supported areas of Luzon.</p>
          <div className="hero-actions">
            <Link href="/download" className="button button-primary"><Icon name="download" size={19} /> {release ? "Get RescueNet" : "View Android release"}</Link>
            <Link href="/hotline-sources" className="button button-secondary">Hotline Sources <Icon name="arrow" size={17} /></Link>
          </div>
          {!release && <p className="release-note"><Icon name="clock" size={16} /> Android download pending release approval.</p>}
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="orbit orbit-outer" /><span className="orbit orbit-inner" />
          <span className="art-plus art-plus-top">+</span><span className="art-plus art-plus-bottom">+</span>
          <span className="art-dot" />
          <Image className="hero-logo" src={rescueNetLogo} alt="" sizes="(max-width: 680px) 220px, 365px" preload />
        </div>
      </section>
      <div className="container"><EmergencyStrip /></div>
      <section className="container content-section" aria-labelledby="home-flow">
        <div className="section-heading">
          <div><h2 id="home-flow">How it works</h2><p>Find contacts based on your area and the service you need.</p></div>
          <Link href="/how-it-works" className="text-link">See the app guide <Icon name="arrow" size={17} /></Link>
        </div>
        <Steps />
      </section>
      <section className="container coverage" aria-labelledby="coverage-title">
        <div className="coverage-panel">
          <span className="icon-box"><Icon name="book" /></span>
          <div><h2 id="coverage-title">Coverage and sources</h2><p>RescueNet covers supported locations across eight Luzon regions. Available contacts vary by place and service.</p></div>
          <SourcesLink />
        </div>
      </section>
    </>
  );
}
