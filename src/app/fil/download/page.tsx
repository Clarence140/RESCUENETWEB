import { Download } from "../../site-pages";
import type { FeedbackSearch } from "../../feedback-form";

export const metadata = {
  title: "Download",
  alternates: { languages: { en: "/download", fil: "/fil/download" } },
};

export default function Page({ searchParams }: { searchParams: FeedbackSearch }) {
  return <Download language="fil" searchParams={searchParams} />;
}
