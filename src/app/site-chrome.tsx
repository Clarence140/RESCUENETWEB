"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import launcher from "./icon.png";
import { Icon } from "./icons";
import { sitePath, translator, type Language } from "./language";

const pages = [
  ["/", "Home", "Home"],
  ["/how-it-works", "How it works", "Paano gamitin"],
  ["/hotline-sources", "Hotline Sources", "Mga Hotline"],
  ["/tutorials/installation", "Videos", "Mga video"],
  ["/updates", "Updates", "Mga update"],
] as const;

function Brand({ language, onClick }: { language: Language; onClick?: () => void }) {
  return <Link href={sitePath(language, "/")} className="brand" onClick={onClick}><Image src={launcher} alt="" width={36} height={36} unoptimized />RescueNet</Link>;
}

export function Header({ language }: { language: Language }) {
  const t = translator(language);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pagePath = language === "fil" ? pathname.slice("/fil".length) || "/" : pathname;

  useEffect(() => {
    const element = header.current;
    if (!element) return;

    const measureHeader = () => {
      document.body.style.setProperty("--site-header-height", `${element.getBoundingClientRect().height}px`);
    };
    const observer = new ResizeObserver(measureHeader);
    observer.observe(element, { box: "border-box" });
    measureHeader();

    return () => {
      observer.disconnect();
      document.body.style.removeProperty("--site-header-height");
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className="site-header" data-public={!pagePath.startsWith("/cwcadmin") && pagePath !== "/feedback"} ref={header} onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        closeMenu();
        menuButton.current?.focus();
      }
    }}>
      <div className="container header-inner">
        <Brand language={language} onClick={closeMenu} />
        <div className="header-actions">
          <nav className="language-switch" aria-label={t("Website language", "Wika ng website")}>
            {(["en", "fil"] as const).map((option) => (
              <Link key={option} href={sitePath(option, pagePath)} onClick={closeMenu} hrefLang={option} lang={option} prefetch={false}
                aria-label={option === "en" ? "EN — English" : "FIL — Filipino"} aria-current={option === language ? "true" : undefined}>
                {option === "en" ? "EN" : "FIL"}
              </Link>
            ))}
          </nav>
          <button ref={menuButton} type="button" className="menu-button" aria-label={open ? t("Close menu", "Isara ang menu") : t("Open menu", "Buksan ang menu")} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
        <nav id="main-navigation" aria-label={t("Main navigation", "Pangunahing menu")} className={open ? "nav open" : "nav"}>
          {pages.map(([href, english, filipino]) => <Link key={href} prefetch={href === "/hotline-sources" ? false : null} href={sitePath(language, href)} aria-current={(pagePath === href || (href.startsWith("/tutorials/") && pagePath.startsWith("/tutorials/"))) ? "page" : undefined} onClick={closeMenu}>{t(english, filipino)}</Link>)}
          <Link href={sitePath(language, "/download")} className="button button-primary nav-download" aria-current={pagePath === "/download" ? "page" : undefined} onClick={closeMenu}>{t("Download", "I-download")}</Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer({ language }: { language: Language }) {
  const t = translator(language);
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-grid">
          <section className="footer-feedback" aria-labelledby="footer-feedback-title">
            <h2 id="footer-feedback-title">{t("Share your feedback", "Magbigay ng feedback")}</h2>
            <p>{t(
              "Your feedback helps us improve RescueNet and keep the project going.",
              "Malaking tulong ang feedback mo para mas mapaganda at maipagpatuloy ang RescueNet.",
            )}</p>
            <Link className="button button-primary" href={sitePath(language, "/feedback")}>{t("Give feedback", "Magpadala ng feedback")}</Link>
          </section>
          <nav className="footer-links" aria-labelledby="footer-quick-links">
            <h2 id="footer-quick-links">{t("Quick links", "Mga link")}</h2>
            {pages.slice(0, 3).map(([href, english, filipino]) => <Link key={href} prefetch={href === "/hotline-sources" ? false : null} href={sitePath(language, href)}>{t(english, filipino)}</Link>)}
          </nav>
          <nav className="footer-links" aria-labelledby="footer-app-links">
            <h2 id="footer-app-links">Android app</h2>
            <Link href={sitePath(language, "/download")}>Download</Link>
            <Link href={sitePath(language, "/tutorials/installation")}>{t("Video tutorials", "Mga video tutorial")}</Link>
            <Link href={sitePath(language, "/updates")}>{t("Updates", "Mga update")}</Link>
          </nav>
        </div>
        <div className="footer-brand-row">
          <Brand language={language} />
          <p>{t("Made by", "Gawa ni")}: <a className="text-link" href="https://code-with-clarencee.vercel.app/" target="_blank" rel="noopener noreferrer">CodeWithClarence</a></p>
        </div>
      </div>
    </footer>
  );
}
