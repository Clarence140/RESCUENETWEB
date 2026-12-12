import { HotlineSources } from "../../site-pages";

export const metadata = {
  title: "Hotline Sources",
  alternates: { languages: { en: "/hotline-sources", fil: "/fil/hotline-sources" } },
};

export default function Page() {
  return <HotlineSources language="en" />;
}
