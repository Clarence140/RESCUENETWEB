import { HowItWorks } from "../../site-pages";

export const metadata = {
  title: "How it works",
  alternates: { languages: { en: "/how-it-works", fil: "/fil/how-it-works" } },
};

export default function Page() {
  return <HowItWorks language="en" />;
}
