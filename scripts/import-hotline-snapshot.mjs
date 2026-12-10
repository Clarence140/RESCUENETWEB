import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { isAbsolute, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [mobilePath, approvalPath] = process.argv.slice(2);
if (!mobilePath) throw new Error("Usage: node scripts/import-hotline-snapshot.mjs <mobile checkout> [approval JSON]");
const mobile = resolve(mobilePath);
const readJson = (path) => JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
const approval = approvalPath ? readJson(approvalPath) : null;

if (approval) {
  const git = (...args) => execFileSync("git", ["-C", mobile, ...args], { encoding: "utf8" }).trim();
  if (!/^[a-f0-9]{40}$/.test(approval.commit) || git("rev-parse", "HEAD") !== approval.commit) {
    throw new Error("Check out the approved mobile commit before importing contacts.");
  }
  if (git("status", "--porcelain", "--untracked-files=no")) {
    throw new Error("The approved mobile checkout must have no changes to tracked files.");
  }
  if (!Array.isArray(approval.entries) || approval.entries.length === 0) {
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
if (approval && FEATURE_FLAGS.ENABLE_NCR_RESEARCH_HOTLINES) {
  const payload = readJson(resolve(mobile, "data/hotlines/ncr-adapter/callable-records.json"));
  researchIndex = research.resolveNcrResearchIndex({ enabled: true, payload });
  if (!researchIndex) throw new Error("Unable to resolve the enabled NCR research data.");
}

const records = [];
const ids = new Set();
const ledgerRoot = resolve(mobile, "reports/hotlines");
const ledgerCache = new Map();
for (const [index, entry] of (approval?.entries ?? []).entries()) {
  const { city, district, service, name, sources } = entry;
  const fail = (reason) => { throw new Error(`Approval entry ${index + 1}: ${reason}`); };
  const area = areaByCity.get(city);
  let districts = getHotlinesByCity(city);
  if (researchIndex) districts = research.integrateResearchHotlines(districts, researchIndex, city).districts;
  const districtData = districts.find((item) => item.district === district);
  if (!area || !districtData) fail("location is absent from the runtime picker or registry");
  const contacts = service === "Roadside"
    ? getFilteredRoadsideHotlines(getRegionForCity(city), "both", city)
    : districtData.hotlines.filter(({ concern }) => concern === service).flatMap((group) => group.services);
  const matches = contacts.filter((contact) => contact.name === name && !research.isEvidenceD(contact));
  if (matches.length !== 1) fail("name and service must identify a unique eligible runtime contact");
  const [contact] = matches;
  const numbers = [...new Set([
    ...research.splitPhoneNumberValues(contact.tel_number).filter(research.isUsablePhoneValue).map((value) => value.replace(/\((\d+)\)/g, "$1").replace(/\s+/g, " ").trim()),
    ...research.splitPhoneNumberValues(contact.mobile_number).filter(research.isUsablePhoneValue).map((value) => value.replace(/^([\d-]+)\s*\([^)]+\)$/, "$1")),
  ])];
  if (!numbers.length) fail("the runtime record has no displayable numbers");

  const address = contact.address?.trim();
  const locationOnly = !address || /^(?:N\/A\b|\(Not specified\)$|National service$)/i.test(address);
  const coverage = contact.coverage_scope || entry.documentedServiceArea;
  if (locationOnly && !coverage) fail("a ledger-backed service area is required when there is no address");
  if (!Array.isArray(sources) || !sources.length) fail("reviewed sources are required");
  const publishedSources = sources.map(({ label, url, ledger, checkedOn }) => {
    const link = new URL(url);
    if (link.protocol !== "https:" || link.username || link.password || !label?.trim()) fail("invalid public source");
    if (checkedOn && (!/^\d{4}-\d{2}-\d{2}$/.test(checkedOn) || new Date(checkedOn).toISOString().slice(0, 10) !== checkedOn)) fail("invalid source check date");
    const path = resolve(ledgerRoot, ledger);
    const fromRoot = relative(ledgerRoot, path);
    if (!fromRoot || fromRoot.startsWith("..") || isAbsolute(fromRoot) || !/\.(?:md|json)$/i.test(path)) fail("source ledger must be in reports/hotlines");
    if (!ledgerCache.has(path)) ledgerCache.set(path, readFileSync(path, "utf8"));
    if (!ledgerCache.get(path).includes(url)) fail("the public source URL is absent from the named ledger");
    return { label, url, checkedOn };
  });
  if (new Set(publishedSources.map(({ url }) => url)).size !== publishedSources.length) fail("duplicate source URL");
  const id = JSON.stringify([city, district, service, name]);
  if (ids.has(id)) fail("duplicate runtime contact");
  ids.add(id);
  records.push({ ...area, id, service, district, name, numbers, address: locationOnly ? undefined : address, coverage, sources: publishedSources });
}

writeFileSync(new URL("../src/app/hotline-sources/snapshot.json", import.meta.url), JSON.stringify({ areas, approved: Boolean(approval), records }, null, 2) + "\n");
console.log(`Imported ${areas.filter(({ locality }) => locality).length} localities, ${areas.filter(({ locality }) => !locality).length} province-level routes, and ${records.length} approved records.`);
