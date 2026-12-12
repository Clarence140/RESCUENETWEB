import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { register } from "node:module";
import { pathToFileURL } from "node:url";

const [mobilePath, websitePath, mode, baselineSnapshotPath, baselineReviewedPath] = process.argv.slice(2);
if (!mobilePath || !websitePath) throw new Error("Usage: node audit-website-parity.mjs <mobile repo> <website repo> [--apply [baseline snapshot baseline reviewed contacts]]");
const mobile = resolve(mobilePath);
const site = resolve(websitePath);
const hook = `export async function resolve(specifier, context, nextResolve) { try { return await nextResolve(specifier, context); } catch (error) { if (["ERR_MODULE_NOT_FOUND", "ERR_UNSUPPORTED_DIR_IMPORT"].includes(error.code) && specifier.startsWith(".")) { for (const candidate of [specifier + ".js", specifier + "/index.js"]) { try { return await nextResolve(candidate, context); } catch (candidateError) { if (candidateError.code !== "ERR_MODULE_NOT_FOUND") throw candidateError; } } } throw error; } }`;
register(`data:text/javascript,${encodeURIComponent(hook)}`);
const load = (file) => import(pathToFileURL(resolve(mobile, file)).href);
const { regions } = await load("data/regionsData.js");
const { getRegionForCity } = await load("data/citiesData.js");
const { getAllDistrictLocations, getHotlinesByCity, getFilteredRoadsideHotlines } = await load("data/hotlineRegistry.js");
const { FEATURE_FLAGS } = await load("constants/featureFlags.js");
const research = await load("services/hotlines/ncrResearchIntegration.js");
const allLocations = getAllDistrictLocations();
const cities = new Set(allLocations.map(({ city }) => city));
const areaByCity = new Map();
for (const region of regions) {
  for (const province of [{ name: "", cities: region.cities ?? [] }, ...region.provinces]) {
    if (province.name && cities.has(province.name)) areaByCity.set(province.name, { region: region.name, province: province.name, locality: "" });
    for (const city of province.cities) if (city.status === "available" && cities.has(city.name)) areaByCity.set(city.name, { region: region.name, province: province.name, locality: city.name });
  }
}
const adapterPayload = JSON.parse(readFileSync(resolve(mobile, "data/hotlines/ncr-adapter/callable-records.json"), "utf8"));
const researchIndex = FEATURE_FLAGS.ENABLE_NCR_RESEARCH_HOTLINES ? research.resolveNcrResearchIndex({ enabled: true, payload: adapterPayload }) : undefined;
const numberKey = (value) => value.replace(/\D/g, "");
const numberValues = (contact) => [...new Set([
  ...research.splitPhoneNumberValues(contact.tel_number).filter(research.isUsablePhoneValue).map((value) => value.replace(/\((\d+)\)/g, "$1").replace(/\s+/g, " ").trim()),
  ...research.splitPhoneNumberValues(contact.mobile_number).filter(research.isUsablePhoneValue).map((value) => value.replace(/^([\d-]+)\s*\([^)]+\)$/, "$1")),
])].filter((value) => /^(?:0\d{9,10}|63\d{9,10})$/.test(numberKey(value)));
const runtime = new Map();
const citywideRoadside = new Set(["National Capital Region (NCR)", "CALABARZON"]);
for (const [city, area] of areaByCity) {
  const districts = getHotlinesByCity(city);
  const integrated = researchIndex ? research.integrateResearchHotlines(districts, researchIndex, city).districts : districts;
  const roadside = getFilteredRoadsideHotlines(getRegionForCity(city), "both", city);
  for (const { district: districtName, hotlines } of integrated) {
    const groups = [...hotlines.filter(({ concern }) => concern !== "Roadside"), { concern: "Roadside", services: roadside }];
    for (const { concern: service, services } of groups) for (const contact of services) {
      const name = contact.name?.replace(/\s+\([^()]*\b911\b[^()]*\)$/, "");
      if (!name || !numberValues(contact).length || research.isEvidenceD(contact)) continue;
      const district = service === "Roadside" && citywideRoadside.has(area.region) ? "" : districtName;
      const key = JSON.stringify([area.region, area.province, area.locality, district, service, name]);
      const prior = runtime.get(key) ?? { numbers: new Set(), locations: [] };
      numberValues(contact).forEach((number) => prior.numbers.add(numberKey(number)));
      prior.locations.push({ city, district, address: contact.address, coverage: contact.coverage_scope });
      runtime.set(key, prior);
    }
  }
}
const snapshot = JSON.parse(readFileSync(baselineSnapshotPath ? resolve(baselineSnapshotPath) : resolve(site, "src/app/hotline-sources/snapshot.json"), "utf8").replace(/^\uFEFF/, ""));
const errs = [];
const seen = new Set();
let allNumbers = 0;
let sources = 0;
for (const record of snapshot.records) {
  const key = JSON.stringify([record.region, record.province, record.locality, record.district, record.service, record.name]);
  const data = runtime.get(key);
  const recordId = JSON.stringify([key, [...(record.numbers ?? [])].map(numberKey).sort()]);
  if (seen.has(recordId)) errs.push({ type: "duplicate", record });
  seen.add(recordId);
  if (!data) {
    errs.push({ type: "not-in-app", record });
    continue;
  }
  const appNumbers = data.numbers;
  const extra = (record.numbers ?? []).filter((number) => !appNumbers.has(numberKey(number)));
  if (extra.length) errs.push({ type: "website-number-not-in-app", name: record.name, locality: record.locality, district: record.district, numbers: extra });
  if (!Array.isArray(record.sources) || !record.sources.length) errs.push({ type: "missing-source", name: record.name, locality: record.locality, service: record.service });
  const citedNumbers = new Set((record.sources ?? []).flatMap((source) => source.numbers ?? []).map(numberKey));
  const uncited = (record.numbers ?? []).filter((number) => !citedNumbers.has(numberKey(number)));
  if (uncited.length) errs.push({ type: "uncited-number", name: record.name, locality: record.locality, numbers: uncited });
  for (const source of record.sources ?? []) {
    sources++;
    const extraneous = (source.numbers ?? []).filter((number) => !(record.numbers ?? []).some((item) => numberKey(item) === numberKey(number)));
    if (extraneous.length) errs.push({ type: "source-number-not-listed", name: record.name, locality: record.locality, url: source.url, numbers: extraneous });
  }
  allNumbers += record.numbers?.length ?? 0;
}
const websiteReviewed = JSON.parse(readFileSync(baselineReviewedPath ? resolve(baselineReviewedPath) : resolve(site, "scripts/website-reviewed-contacts.json"), "utf8").replace(/^\uFEFF/, ""));
const extraCards = websiteReviewed.filter(({ locations, name, service }) => locations.some(({ city, districts }) => districts.some((district) => {
  const area = areaByCity.get(city);
  return !area || !runtime.has(JSON.stringify([area.region, area.province, area.locality, district, service, name]));
})));
if (mode === "--apply") {
  const held = new Map();
  const addHeld = (area, district, service, name, numbers, sourcesForNumbers, reason) => {
    for (const number of numbers) {
      const key = JSON.stringify([area?.region, area?.province, area?.locality, district, service, name, numberKey(number)]);
      const existing = held.get(key);
      if (existing) continue;
      held.set(key, {
        status: "hold",
        region: area?.region,
        province: area?.province,
        locality: area?.locality,
        district,
        service,
        name,
        number,
        sources: (sourcesForNumbers ?? []).filter((source) => (source.numbers ?? []).some((value) => numberKey(value) === numberKey(number))),
        holdReason: reason,
      });
    }
  };
  const keepSources = (sourceList, keep) => sourceList.map((source) => ({
    ...source,
    numbers: (source.numbers ?? []).filter((number) => keep.has(numberKey(number))),
  })).filter((source) => source.numbers.length);
  const reviewedOutput = [];
  for (const { locations, ...contact } of websiteReviewed) {
    const { name, service } = contact;
    for (const { city, districts } of locations) {
      const area = areaByCity.get(city);
      for (const district of districts) {
        const key = JSON.stringify([area?.region, area?.province, area?.locality, district, service, name]);
        const runtimeEntry = runtime.get(key);
        if (!runtimeEntry) {
          addHeld(area, district, service, name, contact.numbers, contact.sources, "No exact service and contact card exists in the app runtime; held until that app record is added or corrected.");
          continue;
        }
        const allowed = new Set(contact.numbers.map(numberKey).filter((number) => runtimeEntry.numbers.has(number)));
        const numbers = contact.numbers.filter((number) => allowed.has(numberKey(number)));
        const cited = new Set(contact.sources.flatMap((source) => source.numbers ?? []).map(numberKey));
        const publishable = numbers.filter((number) => cited.has(numberKey(number)));
        const removed = contact.numbers.filter((number) => !publishable.some((item) => numberKey(item) === numberKey(number)));
        if (removed.length) addHeld(area, district, service, name, removed, contact.sources, "Number is not both present in the app card and cited by a source; held until app data and evidence agree.");
        if (!publishable.length) continue;
        reviewedOutput.push({ ...contact, numbers: publishable, sources: keepSources(contact.sources, new Set(publishable.map(numberKey))), locations: [{ city, districts: [district] }] });
      }
    }
  }

  const records = [];
  for (const record of snapshot.records) {
    const key = JSON.stringify([record.region, record.province, record.locality, record.district, record.service, record.name]);
    const runtimeEntry = runtime.get(key);
    const runtimeNumbers = runtimeEntry?.numbers ?? new Set();
    const cited = new Set((record.sources ?? []).flatMap((source) => source.numbers ?? []).map(numberKey));
    const keep = new Set((record.numbers ?? []).map(numberKey).filter((number) => runtimeNumbers.has(number) && cited.has(number)));
    const removed = (record.numbers ?? []).filter((number) => !keep.has(numberKey(number)));
    const area = areaByCity.get(record.locality || record.province);
    if (!runtimeEntry) addHeld(area, record.district, record.service, record.name, record.numbers ?? [], record.sources, "No exact service and contact card exists in the app runtime; held until that app record is added or corrected.");
    if (removed.length) addHeld(area, record.district, record.service, record.name, removed, record.sources, "Number is not both present in the app card and cited by a source; held until app data and evidence agree.");
    if (!keep.size) continue;
    records.push({ ...record, numbers: record.numbers.filter((number) => keep.has(numberKey(number))), sources: keepSources(record.sources ?? [], keep) });
  }
  const uniqueHeld = [...held.values()];
  const writeJson = (path, value) => writeFileSync(resolve(site, path), JSON.stringify(value, null, 2) + "\n");
  writeJson("scripts/website-reviewed-contacts.json", reviewedOutput);
  writeJson("src/app/hotline-sources/snapshot.json", { ...snapshot, mobileCommit: execFileSync("git", ["-C", mobile, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(), records });
  writeJson("scripts/website-hotline-hold.json", { updatedOn: new Date().toISOString().slice(0, 10), entries: uniqueHeld });
  const typeCounts = Object.groupBy(errs, ({ type }) => type);
  console.log(JSON.stringify({ mode: "applied", snapshotRowsBefore: snapshot.records.length, snapshotRowsAfter: records.length, sourceReferencesBefore: sources, heldItems: uniqueHeld.length, filteredReviewedContacts: reviewedOutput.length, previousMismatchRecords: errs.length, mismatchTypes: Object.fromEntries(Object.entries(typeCounts).map(([key, value]) => [key, value.length])) }, null, 2));
} else {
  const typeCounts = Object.groupBy(errs, ({ type }) => type);
  console.log(JSON.stringify({ mode: "dry-run", mobileLocations: areaByCity.size, runtimeContactKeys: runtime.size, snapshotAreas: snapshot.areas.length, snapshotRecords: snapshot.records.length, snapshotNumbers: allNumbers, sourceReferences: sources, websiteReviewedOverrides: websiteReviewed.length, overridesNotInApp: extraCards.length, mismatchCount: errs.length, mismatchTypes: Object.fromEntries(Object.entries(typeCounts).map(([key, value]) => [key, value.length])), mismatches: errs }, null, 2));
}
