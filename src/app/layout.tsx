import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header, Footer } from "./site-chrome";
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

export const metadata: Metadata = {
  title: { default: "RescueNet | Emergency contacts for Luzon", template: "%s | RescueNet" },
  description: "Explore RescueNet, an independent Android app for emergency contacts and safety guides in supported areas of Luzon.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Browser cursor tools can add attributes to both document elements before hydration.
  return (
    <html lang="en" className={poppins.className} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
