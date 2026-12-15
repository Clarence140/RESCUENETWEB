import { dateLocale, type Language } from "./language";

export const androidRelease = {
  version: "1.4.5",
  date: "2026-12-13",
  bytes: 113890066,
  minimumAndroid: "7.0",
  url: "https://github.com/Clarence140/RESCUENETWEB/releases/download/v1.4.5/RescueNet-Android-v1.4.5-release.apk",
  sha256: "5fc639f9d85e6026a07e91223ab963e04e2c021ced666e9f8f2c721098eebb35",
  notes: {
    en: ["The Privacy Policy now explains that RescueNet is maintained by one person and directs privacy questions or requests to the developer."],
    fil: ["Nilinaw sa Privacy Policy na isang developer ang nag-aasikaso ng RescueNet at sa kanya puwedeng ipadala ang mga tanong o request tungkol sa privacy."],
  },
};

export function displayReleaseDate(date: string, language: Language = "en") {
  return new Intl.DateTimeFormat(dateLocale(language), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date));
}
