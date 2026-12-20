import { Home } from "../home";

export const metadata = {
  alternates: { languages: { en: "/", fil: "/fil" } },
};

export default function Page() {
  return <Home language="fil" />;
}
