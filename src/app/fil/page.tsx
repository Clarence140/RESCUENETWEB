import { Home } from "../site-pages";

export const metadata = {
  alternates: { languages: { en: "/", fil: "/fil" } },
};

export default function Page() {
  return <Home language="fil" />;
}
