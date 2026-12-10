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

export function displayReleaseDate(date: string) {
  return new Intl.DateTimeFormat("en-PH", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date));
}
