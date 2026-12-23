import { dateLocale, type Language } from "./language";
import releases from "./android-builds.json";

export const latestBuild = releases.builds[0];
export const androidRelease = releases.builds.find(build =>
  build.version === releases.published && build.bytes > 0 && build.date &&
  build.url.startsWith("https://github.com/") && /^[a-f0-9]{64}$/.test(build.sha256)
);
export const available = latestBuild === androidRelease;

export function displayReleaseDate(date: string, language: Language = "en") {
  return new Intl.DateTimeFormat(dateLocale(language), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date));
}
