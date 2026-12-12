import { dateLocale, type Language } from "./language";

export type Release = {
  version: string;
  date: string;
  fileSize: string;
  devices: string;
  url: string;
  sha256?: string;
  notes?: string[];
};

export const release: Release | null = getApprovedRelease();

function getApprovedRelease(): Release | null {
  return null;
}

export function displayReleaseDate(date: string, language: Language = "en") {
  return new Intl.DateTimeFormat(dateLocale(language), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date));
}
