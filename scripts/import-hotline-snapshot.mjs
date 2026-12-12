import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { isAbsolute, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadPublicEvidence } from "./verified-hotline-sources.mjs";

const [mobilePath, mode, auditPath] = process.argv.slice(2);
if (!mobilePath || (mode === "--online-audit" && !auditPath)) {
  throw new Error("Usage: node scripts/import-hotline-snapshot.mjs <mobile checkout> [approval JSON | --online-audit <audit directory>]");
}
const mobile = resolve(mobilePath);
const readJson = (path) => JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
const onlineReview = mode === "--online-audit";
const approvalPath = onlineReview ? undefined : mode;
const approval = approvalPath ? readJson(approvalPath) : null;
const git = (...args) => execFileSync("git", ["-C", mobile, ...args], { encoding: "utf8" }).trim();

if (approval || onlineReview) {
  if (approval && (!/^[a-f0-9]{40}$/.test(approval.commit) || git("rev-parse", "HEAD") !== approval.commit)) {
    throw new Error("Check out the approved mobile commit before importing contacts.");
  }
  if (git("status", "--porcelain", "--untracked-files=no")) {
    throw new Error("The approved mobile checkout must have no changes to tracked files.");
  }
  if (approval && (!Array.isArray(approval.entries) || approval.entries.length === 0)) {
    throw new Error("The approval must list at least one reviewed contact.");
  }
}

// Match Metro's extensionless imports, as the mobile runtime audit does.
const hook = `
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (["ERR_MODULE_NOT_FOUND", "ERR_UNSUPPORTED_DIR_IMPORT"].includes(error.code) && specifier.startsWith(".")) {
      for (const candidate of [specifier + ".js", specifier + "/index.js"]) {
        try {
          return await nextResolve(candidate, context);
        } catch (candidateError) {
          if (candidateError.code !== "ERR_MODULE_NOT_FOUND") throw candidateError;
        }
      }
    }
    throw error;
  }
}`;
register(`data:text/javascript,${encodeURIComponent(hook)}`);
const load = (file) => import(pathToFileURL(resolve(mobile, file)).href);
const { regions } = await load("data/regionsData.js");
const { getRegionForCity } = await load("data/citiesData.js");
const { getAllDistrictLocations, getHotlinesByCity, getFilteredRoadsideHotlines } = await load("data/hotlineRegistry.js");
const { FEATURE_FLAGS } = await load("constants/featureFlags.js");
const research = await load("services/hotlines/ncrResearchIntegration.js");
const runtimeLocations = getAllDistrictLocations();
const runtimeCities = new Set(runtimeLocations.map(({ city }) => city));
const areas = [];
const areaByCity = new Map();
function addArea(key, area) {
  if (areaByCity.has(key)) throw new Error(`Duplicate runtime location: ${key}`);
  areas.push(area);
  areaByCity.set(key, area);
}
for (const region of regions) {
  for (const province of [{ name: "", cities: region.cities ?? [] }, ...region.provinces]) {
    if (province.name && runtimeCities.has(province.name)) {
      addArea(province.name, { region: region.name, province: province.name, locality: "" });
    }
    for (const city of province.cities) {
      if (city.status === "available" && runtimeCities.has(city.name)) {
        addArea(city.name, { region: region.name, province: province.name, locality: city.name });
      }
    }
  }
}

let researchIndex;
if ((approval || onlineReview) && FEATURE_FLAGS.ENABLE_NCR_RESEARCH_HOTLINES) {
  const payload = readJson(resolve(mobile, "data/hotlines/ncr-adapter/callable-records.json"));
  researchIndex = research.resolveNcrResearchIndex({ enabled: true, payload });
  if (!researchIndex) throw new Error("Unable to resolve the enabled NCR research data.");
}

const records = [];
const ids = new Set();
const ledgerRoot = resolve(mobile, "reports/hotlines");
const ledgerCache = new Map();
const publicName = (value) => !/\b(?:911|national emergency hotline)\b/i.test(value ?? "");
const nationalFallback = /^(?:Philippine Coast Guard \(PCG\)|DSWD Disaster Response|National Center for Mental Health(?: \(NCMH\))?)$/i;
const isLocalNumber = (value) => /^(?:0\d{9,10}|63\d{9,10})$/.test(value.replace(/\D/g, ""));

function numbersFor(contact) {
  return [...new Set([
    ...research.splitPhoneNumberValues(contact.tel_number).filter(research.isUsablePhoneValue).map((value) => value.replace(/\((\d+)\)/g, "$1").replace(/\s+/g, " ").trim()),
    ...research.splitPhoneNumberValues(contact.mobile_number).filter(research.isUsablePhoneValue).map((value) => value.replace(/^([\d-]+)\s*\([^)]+\)$/, "$1")),
  ])].filter(isLocalNumber);
}

function loadDistricts(city) {
  const districts = getHotlinesByCity(city);
  return researchIndex ? research.integrateResearchHotlines(districts, researchIndex, city).districts : districts;
}

if (onlineReview) {
  const evidence = loadPublicEvidence(auditPath, ledgerRoot);
  const reviewed = new Map();
  const unmatched = new Set();
  const evidenceKey = (city, service, name, number) => JSON.stringify([city, service, name, number.replace(/\D/g, "")]);
  const reviews = [
    ["National Capital Region (NCR)", "./ncr-reviewed-sources.json"],
    ["CALABARZON", "./calabarzon-reviewed-sources.json"],
    ["Central Luzon", "./central-luzon-reviewed-sources.json"],
    ["Ilocos Region", "./ilocos-reviewed-sources.json"],
    ["Cagayan Valley", "./cagayan-valley-reviewed-sources.json"],
    ["Cordillera Administrative Region (CAR)", "./cordillera-reviewed-sources.json"],
    ["MIMAROPA", "./mimaropa-reviewed-sources.json"],
    ["Bicol Region", "./bicol-reviewed-sources.json"],
  ];
  const citywideRoadsideRegions = new Set(["National Capital Region (NCR)", "CALABARZON"]);
  const runtimeNumbersByContact = new Map();
  for (const [region, path] of reviews) {
    for (const { city, service, name, numbers, source } of readJson(new URL(path, import.meta.url))) {
      const link = new URL(source.url);
      if (areaByCity.get(city)?.region !== region || !numbers.length || !numbers.every(isLocalNumber) ||
          link.protocol !== "https:" || link.username || link.password || !publicName(link.href) ||
          !source.label?.trim() || !publicName(source.label) || !/^\d{4}-\d{2}-\d{2}$/.test(source.checkedOn) ||
          (source.publishedOn && !/^202[56]-\d{2}-\d{2}$/.test(source.publishedOn))) {
        throw new Error(`Invalid reviewed source for ${city}: ${name}`);
      }
      for (const number of numbers) {
        const key = evidenceKey(city, service, name, number);
        if (reviewed.has(key)) throw new Error(`Duplicate reviewed number: ${key}`);
        reviewed.set(key, source);
        unmatched.add(key);
      }
    }
  }
  const covered = new Set();
  const eligible = new Set();
  for (const [city, area] of areaByCity) {
    const roadside = getFilteredRoadsideHotlines(getRegionForCity(city), "both", city);
    for (const { district: runtimeDistrict, hotlines } of loadDistricts(city)) {
      const groups = [...hotlines.filter(({ concern }) => concern !== "Roadside"), { concern: "Roadside", services: roadside }];
      for (const { concern: service, services } of groups) {
        // Roadside operators use city and route coverage regardless of the selected district.
        const district = service === "Roadside" && citywideRoadsideRegions.has(area.region) ? "" : runtimeDistrict;
        for (const contact of services) {
          const name = contact.name?.replace(/\s+\([^()]*\b911\b[^()]*\)$/, "");
          if (!name || !publicName(name) || nationalFallback.test(name) || research.isEvidenceD(contact)) continue;
          const candidates = numbersFor(contact);
          if (!candidates.length) continue;
          const runtimeKey = JSON.stringify([area.region, area.province, area.locality, district, service, name]);
          const runtimeNumbers = runtimeNumbersByContact.get(runtimeKey) ?? new Set();
          candidates.forEach((number) => runtimeNumbers.add(number.replace(/\D/g, "")));
          runtimeNumbersByContact.set(runtimeKey, runtimeNumbers);
          const id = JSON.stringify([city, district, service, contact.name, candidates]);
          if (eligible.has(id)) continue;
          eligible.add(id);
          const numbers = [];
          const sources = new Map();
          let address;
          let facilityDirectory = false;
          for (const number of candidates) {
            const key = evidenceKey(city, service, contact.name, number);
            const reviewedSource = reviewed.get(key);
            if (reviewedSource) unmatched.delete(key);
            // A local line on a card with a short-code label requires an explicit review.
            if (name !== contact.name && !reviewedSource) continue;
            const hit = reviewedSource ?? evidence(area, service, contact, number);
            if (!hit || !publicName(hit.url)) continue;
            numbers.push(number);
            if (hit.addressSupported && publicName(contact.address)) address = contact.address;
            facilityDirectory ||= hit.facilityDirectory;
            const { label, url, publishedOn, checkedOn } = hit;
            const source = sources.get(url) ?? { label, url, publishedOn, checkedOn, numbers: [] };
            source.numbers.push(number);
            sources.set(url, source);
          }
          if (!numbers.length) continue;
          covered.add(city);
          const coverage = service === "Roadside" && publicName(contact.coverage_scope) ? contact.coverage_scope : undefined;
          records.push({ ...area, id: createHash("sha256").update(id).digest("hex").slice(0, 20), service, district, name, numbers, address, coverage, facilityDirectory: facilityDirectory || undefined, sources: [...sources.values()] });
        }
      }
    }
  }
  if (unmatched.size) throw new Error(`Reviewed numbers missing from the mobile runtime:\n${[...unmatched].join("\n")}`);
  console.log(`Matched ${records.length} of ${eligible.size} eligible runtime cards across ${covered.size} location routes.`);

  const contactKey = ({ region, province, locality, district, service, name }) =>
    JSON.stringify([region, province, locality, district, service, name]);
  const recordIndexes = new Map(records.map((record, index) => [contactKey(record), index]));
  const localDistricts = new Set(runtimeLocations.map(({ city, district }) => JSON.stringify([city, district])));
  const supportedServices = new Set(["Crime", "Fire", "Medical Emergency", "Power & Utilities", "Rescue", "Roadside"]);
  const websiteKeys = new Set();
  for (const { locations, ...contact } of readJson(new URL("./website-reviewed-contacts.json", import.meta.url))) {
    const { name, service, numbers, sources } = contact;
    const citedNumbers = new Set(sources.flatMap((source) => source.numbers));
    if (!name?.trim() || !publicName(name) || nationalFallback.test(name) || !supportedServices.has(service) ||
        !numbers.length || new Set(numbers).size !== numbers.length || citedNumbers.size !== numbers.length ||
        !numbers.every((number) => isLocalNumber(number) && citedNumbers.has(number)) || !locations.length) {
      throw new Error(`Invalid website contact: ${name}`);
    }
    for (const { url, label, checkedOn, publishedOn, numbers: sourceNumbers } of sources) {
      const link = new URL(url);
      if (link.protocol !== "https:" || link.username || link.password || !publicName(url) ||
          !label?.trim() || !publicName(label) || !/^\d{4}-\d{2}-\d{2}$/.test(checkedOn) ||
          (publishedOn && !/^202[56]-\d{2}-\d{2}$/.test(publishedOn)) || !sourceNumbers.length) {
        throw new Error(`Invalid website source: ${name}`);
      }
    }
    for (const { city, districts } of locations) {
      const area = areaByCity.get(city);
      if (!area || !districts.length || districts.some((district) => !publicName(district) || !localDistricts.has(JSON.stringify([city, district])))) {
        throw new Error(`Invalid website contact location: ${city}, ${name}`);
      }
      for (const district of districts) {
        const record = { ...area, district, ...contact };
        const key = contactKey(record);
        const runtimeNumbers = runtimeNumbersByContact.get(key);
        if (!runtimeNumbers) throw new Error(`Website contact has no matching mobile runtime card: ${city}, ${district}, ${service}, ${name}`);
        const unmatchedNumbers = numbers.filter((number) => !runtimeNumbers.has(number.replace(/\D/g, "")));
        if (unmatchedNumbers.length) throw new Error(`Website contact contains numbers absent from its mobile runtime card: ${city}, ${district}, ${service}, ${name}: ${unmatchedNumbers.join(", ")}`);
        if (websiteKeys.has(key)) throw new Error(`Duplicate website contact: ${city}, ${district}, ${name}`);
        websiteKeys.add(key);
        const index = recordIndexes.get(key);
        const id = index === undefined
          ? createHash("sha256").update(`website:${key}`).digest("hex").slice(0, 20)
          : records[index].id;
        if (index === undefined) records.push({ ...record, id });
        else records[index] = { ...record, id };
      }
    }
  }
  const areaOrder = new Map(areas.map(({ locality, province }, index) => [locality || province, index]));
  records.sort((a, b) => areaOrder.get(a.locality || a.province) - areaOrder.get(b.locality || b.province));
}

for (const [index, entry] of (approval?.entries ?? []).entries()) {
  const { city, district, service, name, sources } = entry;
  const fail = (reason) => { throw new Error(`Approval entry ${index + 1}: ${reason}`); };
  const area = areaByCity.get(city);
  const districts = loadDistricts(city);
  const districtData = districts.find((item) => item.district === district);
  if (!area || !districtData) fail("location is absent from the runtime picker or registry");
  const contacts = service === "Roadside"
    ? getFilteredRoadsideHotlines(getRegionForCity(city), "both", city)
    : districtData.hotlines.filter(({ concern }) => concern === service).flatMap((group) => group.services);
  const matches = contacts.filter((contact) => contact.name === name && !research.isEvidenceD(contact));
  if (matches.length !== 1) fail("name and service must identify a unique eligible runtime contact");
  const [contact] = matches;
  const numbers = numbersFor(contact);
  if (!publicName(contact.name) || !numbers.length) fail("the runtime record has no eligible public local contact");

  const address = contact.address?.trim();
  const locationOnly = !address || /^(?:N\/A\b|\(Not specified\)$|National service$)/i.test(address);
  const coverage = contact.coverage_scope || entry.documentedServiceArea;
  if (locationOnly && !coverage) fail("a ledger-backed service area is required when there is no address");
  if (!Array.isArray(sources) || !sources.length) fail("reviewed sources are required");
  const publishedSources = sources.map(({ label, url, ledger, checkedOn, publishedOn }) => {
    const link = new URL(url);
    if (link.protocol !== "https:" || link.username || link.password || !label?.trim() || !publicName(label) || !publicName(url)) fail("invalid public source");
    if (checkedOn && (!/^\d{4}-\d{2}-\d{2}$/.test(checkedOn) || new Date(checkedOn).toISOString().slice(0, 10) !== checkedOn)) fail("invalid source check date");
    const path = resolve(ledgerRoot, ledger);
    const fromRoot = relative(ledgerRoot, path);
    if (!fromRoot || fromRoot.startsWith("..") || isAbsolute(fromRoot) || !/\.(?:md|json)$/i.test(path)) fail("source ledger must be in reports/hotlines");
    if (!ledgerCache.has(path)) ledgerCache.set(path, readFileSync(path, "utf8"));
    if (!ledgerCache.get(path).includes(url)) fail("the public source URL is absent from the named ledger");
    return { label, url, checkedOn, publishedOn };
  });
  if (new Set(publishedSources.map(({ url }) => url)).size !== publishedSources.length) fail("duplicate source URL");
  const id = JSON.stringify([city, district, service, name]);
  if (ids.has(id)) fail("duplicate runtime contact");
  ids.add(id);
  records.push({ ...area, id, service, district, name, numbers, address: locationOnly ? undefined : address, coverage, sources: publishedSources });
}

writeFileSync(new URL("../src/app/hotline-sources/snapshot.json", import.meta.url), JSON.stringify({ areas, approved: Boolean(approval), mobileCommit: git("rev-parse", "HEAD"), records }, null, 2) + "\n");
console.log(`Imported ${areas.filter(({ locality }) => locality).length} localities, ${areas.filter(({ locality }) => !locality).length} province-level routes, and ${records.length} source-backed records.`);
