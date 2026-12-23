import snapshot from "../../hotline-sources/snapshot.json";
import { samePlace } from "../../tour-places";

// Send only display names to the simulation. Dialable details stay in the directory.
export function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const place = {
    region: query.get("region") ?? "",
    province: query.get("province") ?? "",
    locality: query.get("locality") ?? "",
  };
  const district = query.get("district");
  const service = query.get("service");
  const expressway = query.get("road") === "expressway";
  const names = new Set<string>();
  for (const row of snapshot.records) {
    if (!place.locality || !samePlace(row, place) || row.service !== service) continue;
    if (district && row.district && row.district !== district) continue;
    if (service === "Roadside" && expressway !== /toll|plex|slex|skyway/i.test(row.name)) continue;
    names.add(row.name);
  }
  return Response.json([...names].slice(0, 3));
}
