import { SiteLayout, siteMetadata } from "../site-layout";

export const metadata = siteMetadata("fil");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout language="fil">{children}</SiteLayout>;
}
