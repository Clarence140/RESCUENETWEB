import snapshot from "./hotline-sources/snapshot.json";
import { type Area, type Place } from "./tour-places";

function key(p: Place) {
  return JSON.stringify([p.region, p.province, p.locality]);
}

// A province-wide record is not an extra city in the phone picker.
const districts = new Map<string, Set<string>>();
for (const row of snapshot.records) {
  if (!row.locality || !row.district) continue;
  const id = key(row);
  const names = districts.get(id) ?? new Set<string>();
  names.add(row.district);
  districts.set(id, names);
}

export const tourAreas: Area[] = snapshot.areas
  .filter((p) => p.locality)
  .map((p) => {
    const names = [...(districts.get(key(p)) ?? [])];
    return { ...p, districts: names.length > 1 ? names : [] };
  });
