export type Place = { region: string; province: string; locality: string };
export type Selection = Place & { district: string };
export type Area = Place & { districts: string[] };

export function samePlace(a: Place, b: Place) {
  return a.locality === b.locality && a.province === b.province && a.region === b.region;
}

export const sample: Selection = {
  region: "National Capital Region (NCR)",
  province: "",
  locality: "Quezon City",
  district: "District 1",
};

export const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
export const regionName = (s: string) => (s === sample.region ? "NCR" : s);
export const placeName = (p: Selection, fil: boolean) =>
  [fil ? p.district.replace(/^District /, "Distrito ") : p.district, p.locality]
    .filter(Boolean)
    .join(", ");
