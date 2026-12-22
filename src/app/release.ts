import { dateLocale, type Language } from "./language";

export const androidRelease = {
  version: "1.4.6",
  date: "2026-12-22",
  bytes: 113888902,
  minimumAndroid: "7.0",
  url: "https://github.com/Clarence140/RESCUENETWEB/releases/download/v1.4.6/RescueNet-Android-v1.4.6-release.apk",
  sha256: "744fa34ba2dabf6ab1424bdf78ad91f0e385505f12f1d726ae853add1b2059cb",
  notes: {
    en: ["Refined the About the Developer page with clearer sections and grouped links."],
    fil: ["Inayos ang pahina ng Tungkol sa Developer at pinagsama-sama ang mga link."],
  },
};

export function displayReleaseDate(date: string, language: Language = "en") {
  return new Intl.DateTimeFormat(dateLocale(language), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date));
}
