import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header, Footer } from "./site-chrome";
import { translator, type Language } from "./language";
import "./globals.css";

const poppins = localFont({
  src: [
    { path: "./fonts/Poppins_400Regular.ttf", weight: "400" },
    { path: "./fonts/Poppins_500Medium.ttf", weight: "500" },
    { path: "./fonts/Poppins_600SemiBold.ttf", weight: "600" },
    { path: "./fonts/Poppins_700Bold.ttf", weight: "700" },
  ],
  display: "swap",
});

export function siteMetadata(language: Language): Metadata {
  const t = translator(language);
  return {
    title: { default: t("RescueNet Philippines | Emergency contacts for Luzon", "RescueNet Philippines | Mga emergency contact sa Luzon"), template: "%s | RescueNet Philippines" },
    description: t(
      "Explore RescueNet, an independent Android app for emergency contacts and safety guides in supported areas of Luzon.",
      "Kilalanin ang RescueNet, isang Android app para sa mga emergency contact at gabay sa kaligtasan sa Luzon.",
    ),
    icons: { icon: "/icon.png" },
  };
}

export function SiteLayout({ children, language }: { children: React.ReactNode; language: Language }) {
  const t = translator(language);
  // Browser cursor tools can add attributes to both document elements before hydration.
  return (
    <html lang={language} className={poppins.className} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main">{t("Skip to content", "Dumiretso sa content")}</a>
        <Header language={language} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer language={language} />
      </body>
    </html>
  );
}
