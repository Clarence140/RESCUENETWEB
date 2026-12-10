"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import launcher from "./icon.png";
import { Icon } from "./icons";

const pages = [
  ["/", "Home"],
  ["/how-it-works", "How it works"],
  ["/hotline-sources", "Hotline Sources"],
  ["/updates", "Updates"],
] as const;

function Brand({ onClick }: { onClick?: () => void }) {
  return <Link href="/" className="brand" onClick={onClick}><Image src={launcher} alt="" width={36} height={36} unoptimized />RescueNet</Link>;
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand onClick={() => setOpen(false)} />
        <button type="button" className="menu-button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} />
        </button>
        <nav id="main-navigation" aria-label="Main navigation" className={open ? "nav open" : "nav"}>
          {pages.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
          <Link href="/download" className="button button-primary nav-download" aria-current={pathname === "/download" ? "page" : undefined} onClick={() => setOpen(false)}><Icon name="download" size={17} /> Download</Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div><Brand /><p>Independent emergency reference for Luzon, Philippines.</p></div>
        <nav aria-label="Footer navigation">
          {pages.slice(1).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          <Link href="/download">Download</Link>
        </nav>
      </div>
    </footer>
  );
}
