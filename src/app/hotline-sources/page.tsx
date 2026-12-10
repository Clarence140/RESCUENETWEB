import type { Metadata } from "next";
import { Icon } from "../icons";
import { Directory } from "./directory";
import snapshot from "./snapshot.json";

export const metadata: Metadata = { title: "Hotline Sources" };

export default function HotlineSources() {
  return (
    <div className="container interior">
      <header className="page-heading hotline-page-heading">
        <h1>Hotline Sources</h1>
        <p>Find published emergency contacts in Luzon by location or service.</p>
      </header>
      <aside className="hotline-source-note" aria-labelledby="source-period">
        <div className="hotline-note-heading">
          <Icon name="book" size={19} />
          <h2 id="source-period">About these sources</h2>
        </div>
        <div className="hotline-note-copy">
          <p>We checked public online sources for 2025–2026 without placing calls. Each listing shows when we checked the link and the source date if available.</p>
          <p lang="tl">Mga sangguniang online lang ang kasama. May mga lugar at serbisyong wala pang nakumpirmang numero.</p>
        </div>
      </aside>
      <Directory areas={snapshot.areas} records={snapshot.records} />
    </div>
  );
}
