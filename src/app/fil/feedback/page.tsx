import { FeedbackPage, type FeedbackSearch } from "../../feedback-form";

export const metadata = {
  title: "Feedback",
  alternates: { languages: { en: "/feedback", fil: "/fil/feedback" } },
};

export default function Page({ searchParams }: { searchParams: FeedbackSearch }) {
  return <FeedbackPage language="fil" searchParams={searchParams} />;
}
