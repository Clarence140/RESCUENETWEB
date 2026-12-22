import { dateLocale, type Language } from "./language";
import releases from "./android-builds.json";

export const latestBuild = releases.builds[0];
const published = releases.builds.find(build => build.version === releases.published);
if (!published) throw new Error("Missing published Android build");
export const androidRelease = published;
export const available = latestBuild.version === androidRelease.version;

export function displayReleaseDate(date: string, language: Language = "en") {
  return new Intl.DateTimeFormat(dateLocale(language), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date));
}
