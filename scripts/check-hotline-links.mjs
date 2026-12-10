import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";

const [mobile, cache, retryMode] = process.argv.slice(2);
if (!mobile || !cache) throw new Error("Usage: node scripts/check-hotline-links.mjs <mobile checkout> <private audit directory>");
const root = resolve(mobile, "reports/hotlines");
const reports = [
  ["National Capital Region (NCR)", "NCR-IMPLEMENTATION-READINESS.md"],
  ["Cordillera Administrative Region (CAR)", "CORDILLERA-CONTACT-REVIEW.md"],
  ["Ilocos Region", "ILOCOS-CONTACT-REVIEW.md"],
  ["Cagayan Valley", "CAGAYAN-VALLEY-CONTACT-REVIEW.md"],
  ["Central Luzon", "CENTRAL-LUZON-SOURCES.md"],
  ["CALABARZON", "calabarzon/CALABARZON-RUNTIME-READINESS.md"],
  ["MIMAROPA", "MIMAROPA-CONTACT-REVIEW.md"],
  ["Bicol Region", "BICOL-CONTACT-REVIEW.md"],
];
const providers = /^(?:www\.)?(?:ltdrrmo\.ph|camsnorte\.com|inec-ec\.com|iseco\.org|iselco2\.com\.ph|marelco\.org\.ph|paleco\.net|puertoprincesa\.ph|palaro\.ilocosnorte\.ph|ficelco\.com|soreco1\.org|sorecodos\.com|casureco1\.com|meralco\.com\.ph|lipamedix\.com|sanmiguel\.com\.ph|apsemo\.com|beneco\.com\.ph|mopreco\.com\.ph|kaelco\.com\.ph|cagelco2\.org\.ph)$/i;
const safeUrl = (url) => {
  const { hostname, protocol, username, password, port } = new URL(url);
  return protocol === "https:" && !username && !password && !port &&
    (hostname.endsWith(".gov.ph") || providers.test(hostname)) && hostname !== "ehotlines.e.gov.ph" &&
    !/(?:^|[\/\-_])(?:911|login|logout|signout)(?:[\/\-_.?]|$)/i.test(new URL(url).pathname);
};
const sources = new Map();
function add(region, ledger, label, url, publishedOn) {
  try {
    if (!safeUrl(url) || /\.pdf(?:#|$|\?)/i.test(url)) return;
    const canonical = new URL(url);
    canonical.hash = "";
    const key = canonical.href;
    const current = sources.get(key) ?? { url: key, refs: [] };
    if (!current.refs.some((ref) => ref.ledger === ledger && ref.region === region)) {
      current.refs.push({ region, ledger, label, publishedOn });
    }
    sources.set(key, current);
  } catch {
    // A malformed source citation is ineligible.
  }
}
for (const [region, ledger] of reports) {
  for (const match of readFileSync(resolve(root, ledger), "utf8").matchAll(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g)) {
    add(region, ledger, match[1], match[2]);
  }
}
for (const file of readdirSync(root, { recursive: true })) {
  const ledger = file.replaceAll("\\", "/");
  const calabarzon = ledger === "calabarzon/calabarzon-consolidated-2025-2026.json";
  if (!calabarzon && !/^[^/]+\/[^/]+-hotlines-2025-2026\.json$/.test(ledger)) continue;
  const { records } = JSON.parse(readFileSync(resolve(root, ledger), "utf8").replace(/^\uFEFF/, ""));
  for (const record of records ?? []) {
    if (!["A", "B"].includes(record.evidence_status) || !/^202[56]-\d\d-\d\d$/.test(record.source_date)) continue;
    add(calabarzon ? "CALABARZON" : "National Capital Region (NCR)", ledger, record.source_title, record.source_url, record.source_date);
  }
}

const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
mkdirSync(cache, { recursive: true });
const checkedToday = new Set();
for (const file of readdirSync(cache).filter((name) => /^(?:\d+|html-[a-f0-9]+)\.json$/.test(name))) {
  const path = resolve(cache, file);
  const saved = JSON.parse(readFileSync(path, "utf8"));
  const source = sources.get(saved.url);
  if (!source || saved.checkedOn !== date) continue;
  checkedToday.add(saved.url);
  if (JSON.stringify(saved.refs) !== JSON.stringify(source.refs)) {
    writeFileSync(path, JSON.stringify({ ...saved, refs: source.refs }));
  }
}
const jobs = [...sources.values()].filter(({ url, refs }) => !checkedToday.has(url) &&
  (retryMode !== "--providers" || providers.test(new URL(url).hostname)) &&
  (retryMode !== "--structured" || refs.some(({ ledger }) => ledger.endsWith(".json"))));
console.log("Checking " + jobs.length + " distinct public HTML URLs");
const active = new Set();
const pending = jobs.slice();
async function check({ url, refs }) {
  const originalHost = new URL(url).hostname.replace(/^www\./, "");
  try {
    let target = url;
    let response;
    for (let count = 0; count < 5; count++) {
      response = await fetch(target, { redirect: "manual", signal: AbortSignal.timeout(8500), headers: { accept: "text/html,application/xhtml+xml" } });
      if (![301, 302, 303, 307, 308].includes(response.status)) break;
      const destination = new URL(response.headers.get("location"), target);
      if (!safeUrl(destination.href) || destination.hostname.replace(/^www\./, "") !== originalHost) return;
      await response.body?.cancel();
      target = destination.href;
    }
    if (!response?.ok || !/html/i.test(response.headers.get("content-type") ?? "")) return;
    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      size += chunk.byteLength;
      if (size > 2_500_000) return;
      chunks.push(chunk);
    }
    const html = Buffer.concat(chunks).toString("utf8");
    if (/just a moment|captcha challenge|access denied|page not found/i.test(html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1] ?? "")) return;
    const key = createHash("sha256").update(url).digest("hex");
    writeFileSync(resolve(cache, "html-" + key + ".json"), JSON.stringify({ url, refs, checkedOn: date, html }));
  } catch {
    // Unreachable, timed-out and unreadable sources are excluded from the cache.
  }
}
async function worker() {
  while (pending.length) {
    const offset = pending.findIndex(({ url }) => !active.has(new URL(url).hostname));
    if (offset < 0) return;
    const [job] = pending.splice(offset, 1);
    const host = new URL(job.url).hostname;
    active.add(host);
    try {
      await check(job);
    } finally {
      active.delete(host);
    }
  }
}
await Promise.all(Array.from({ length: 16 }, worker));
console.log("Readable HTML sources: " + readdirSync(cache).filter((file) => /^(?:\d+|html-[a-f0-9]+)\.json$/.test(file)).length);
