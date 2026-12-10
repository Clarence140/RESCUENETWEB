import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const words = (value) => value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(/[a-z0-9]+/g) ?? [];
const fold = (value) => words(value).join(" ");
const insignificant = new Set("the and for city district municipal municipality province provincial emergency services station office contact hotline local public national general center contact number branch lgu pnp bfp rescue medical hospital water power utilities police fire".split(" "));
const significant = (value) => words(value).filter((word) => word.length > 2 && !insignificant.has(word));
const entities = { amp: "&", apos: "'", quot: '"', lt: "<", gt: ">", nbsp: " ", ensp: " ", thinsp: " ", ndash: "-", mdash: "-" };

function text(html) {
  return html
    .replace(/<!--[\s\S]*?-->|<(script|style|svg|nav|header|footer|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/(?:tr|p|li|h[1-6]|div)>|<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:td|th)>/gi, " | ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (_, entity) => {
      if (entity[0] !== "#") return entities[entity.toLowerCase()] ?? " ";
      const num = entity[1].toLowerCase() === "x" ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
      return num > 0 && num <= 0x10ffff ? String.fromCodePoint(num) : " ";
    })
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n\s*\n/g, "\n");
}

const phone = /(?<!\d)(?:\(?\+?63\)?|\(?0\)?)[ .\-()\t]*(?:\d[ .\-()\t]*){8,10}\d(?![ .\-()\t]*\d)/gu;
const phoneKey = (value) => value.replace(/\D/g, "").replace(/^63(?=\d{9,10}$)/, "0");
const wordPresent = (value, term) => (" " + value + " ").includes(" " + term + " ");
const plainLocality = (value) => fold(value.replace(/\([^)]*\)|\b(?:city|municipality)(?: of)?\b/gi, ""));

function declaredDate(source, visible) {
  // The publisher dates this advisory in its news index.
  if (source.url === "https://www.sanmiguel.com.ph/corporate/news/smc-tollways-gear-up-for-undas-traffic-surge") return "2025-10-28";
  const datedPath = source.url.match(/\/(20\d{2})\/(\d{2})\/(\d{2})(?:\/|$)/);
  const meta = source.html.match(/<meta\s+[^>]*property=["']article:published_time["'][^>]*content=["'](\d{4}-\d\d-\d\d)/i);
  const effective = visible.match(/\bas of ((?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, 202[56])\b/i);
  return (meta && meta[1]) || (datedPath && datedPath.slice(1).join("-")) || (effective && new Date(effective[1] + " UTC").toISOString().slice(0, 10)) || undefined;
}

const serviceTerms = {
  Fire: /\b(?:fire|bfp)\b/,
  Crime: /\b(?:police|pnp|pcp|mps|cps)\b/,
  Rescue: /\b(?:rescue|ambulance|(?:c|m|p)?drrm[oc]?|eoc|disaster|emergency response|coast guard)\b/,
  "Medical Emergency": /\b(?:hospital|health|clinic|infirmary|medical|ambulance|rhu)\b/,
  Roadside: /\b(?:expressways?|tollways?|highways?|towing|roadside|motorists?)\b/,
  "Power & Utilities": /\b(?:electric|electricity|power|water|cooperative)\b/,
};

function score(hit, area, service, contact) {
  const locality = plainLocality(area.locality);
  const province = fold(area.province);
  const nameWords = [...new Set(significant(contact.name))].filter((word) => word !== locality && word !== province);
  const matchedName = nameWords.filter((word) => wordPresent(hit.near, word));
  const context = serviceTerms[service]?.test(hit.near);
  const localRow = locality && wordPresent(hit.row, locality);
  const localContext = locality && wordPresent(hit.near, locality);
  const provinceContext = province && wordPresent(hit.near, province);
  if (service === "Roadside" && new URL(hit.url).hostname === "www.sanmiguel.com.ph") {
    const route = contact.name.match(/\b(?:SLEX|STAR|TPLEX|Skyway)\b/i)?.[0];
    if (!route) return 0;
    if (route === "TPLEX" && !["Tarlac", "Pangasinan", "La Union"].includes(area.province)) return 0;
    for (const segment of hit.raw.split(/(?=\b(?:SLEX|STAR|TPLEX|Skyway)\b)/i)) {
      if (segment.toLowerCase().startsWith(route.toLowerCase()) && [...segment.matchAll(phone)].some(([number]) => phoneKey(number) === hit.number)) return 10;
    }
    return 0;
  }
  if (service === "Power & Utilities" && context) {
    const operator = new URL(hit.url).hostname.replace(/^www\./, "").split(".")[0];
    if (operator.length > 3 && wordPresent(fold(contact.name), operator)) return 7;
  }
  if (hit.page) {
    if (service !== "Medical Emergency" || /\b(?:ER|emergency room|direct emergency)\b/i.test(contact.name)) return 0;
    const addressTokens = significant(contact.address ?? "");
    const localityMatches = localRow || addressTokens.some((word) => wordPresent(hit.row, word));
    const facilityTerms = /\b(?:hospital|infirmary|medical|clinic|center|health|ambulance)\b/.test(hit.row);
    return facilityTerms && localityMatches && matchedName.length ? 8 : 0;
  }
  // Rows in the provincial Isabela directory identify the three service columns.
  if (hit.url === "https://provinceofisabela.gov.ph/emergency-hotlines/" && localRow) {
    const columns = hit.raw.split("|").map((value) => value.trim());
    const column = { Crime: 1, Fire: 2, Rescue: 3 }[service];
    return column && phoneKey(columns[column] ?? "") === hit.number ? 10 : 0;
  }
  if (localRow && context && !hit.raw.includes("|")) return 6;
  if (localRow && context && matchedName.length) return 6;
  if (context && matchedName.length >= 2) return 5;
  if (context && localContext && matchedName.length) return 4;
  if (service === "Power & Utilities" && context && matchedName.length && provinceContext) return 3;
  return 0;
}

function publicLabel(hit, ref) {
  const label = ref.label.trim();
  return label && label.length < 100 && !/\b911\b|indexed|recheck|mirror|timeout|unconfirmed|no text|\b403\b/i.test(label)
    ? label
    : new URL(hit.url).hostname.replace(/^www\./, "");
}

export function loadPublicEvidence(cache, ledgerRoot) {
  const byPhone = new Map();
  const ledgers = new Map();
  for (const file of readdirSync(cache).filter((name) => /^(?:\d+|(?:html|pdf)-[a-f0-9]+)\.json$/.test(name))) {
    const source = JSON.parse(readFileSync(resolve(cache, file), "utf8"));
    if (new URL(source.url).hostname === "ehotlines.e.gov.ph") continue;
    const visible = source.html ? text(source.html) : "";
    const sourceDate = source.html ? declaredDate(source, visible) : undefined;
    if (sourceDate && !/^202[56]-/.test(sourceDate)) continue;
    const refs = source.refs.flatMap((ref) => {
      if (!ledgers.has(ref.ledger)) ledgers.set(ref.ledger, readFileSync(resolve(ledgerRoot, ref.ledger), "utf8"));
      const raw = ledgers.get(ref.ledger);
      if (!raw.includes(source.url)) return [];
      if (!ref.ledger.endsWith(".json")) return [ref];
      const { metadata, records } = JSON.parse(raw.replace(/^\uFEFF/, ""));
      return records.filter((record) => ["A", "B"].includes(record.evidence_status) && record.source_url === source.url)
        .filter((record) => !/\b(?:conflicting|differs|conflict|duplicate|unconfirmed)\b/i.test(record.notes ?? ""))
        .map((record) => ({ ...ref, city: plainLocality(metadata?.city ?? record.district ?? ""), publishedOn: record.source_date, category: fold(record.concern_group), numbers: record.phone_number?.split(/\s*[/;]\s*/).map(phoneKey) ?? [] }));
    });
    if (!refs.length) continue;
    const sections = source.pages ?? [visible];
    for (const [section, content] of sections.entries()) {
      const lines = content.split("\n").map((line) => line.trim()).filter(Boolean);
      for (const [index, line] of lines.entries()) {
        // PDF columns are fixed-width. Keep their separators so a phone match cannot span columns.
        const scan = source.pages ? line.replace(/ {2,}/g, " | ") : line;
        for (const match of scan.matchAll(phone)) {
          const number = phoneKey(match[0]);
          if (!/^0\d{9,10}$/.test(number)) continue;
          const hit = {
            number, url: source.url, checkedOn: source.checkedOn, sourceDate, refs,
            page: source.pages ? section + 1 : undefined,
            raw: line, row: fold(line), near: fold(source.pages ? line : lines.slice(Math.max(0, index - 2), index + 3).join(" ")),
          };
          const hits = byPhone.get(number) ?? [];
          hits.push(hit);
          byPhone.set(number, hits);
        }
      }
    }
  }

  return (area, service, contact, number) => {
    const results = [];
    // The displayed phone number must also appear as a complete number on the source page.
    for (const hit of byPhone.get(phoneKey(number)) ?? []) {
      for (const ref of hit.refs) {
        if (ref.region !== area.region) continue;
        const publishedOn = ref.publishedOn ?? hit.sourceDate;
        if (publishedOn && !/^202[56]-\d\d-\d\d$/.test(publishedOn)) continue;
        const documented = ref.city && plainLocality(area.locality) === ref.city && fold(service) === ref.category && ref.numbers.includes(hit.number);
        const rank = documented ? 10 : score(hit, area, service, contact);
        if (!rank) continue;
        results.push({
          rank,
          addressSupported: contact.address && wordPresent(hit.near, fold(contact.address)),
          facilityDirectory: Boolean(hit.page),
          label: publicLabel(hit, ref), url: hit.page ? hit.url + "#page=" + hit.page : hit.url, publishedOn, checkedOn: hit.checkedOn,
        });
      }
    }
    results.sort((a, b) => (b.publishedOn ?? "").localeCompare(a.publishedOn ?? "") || b.rank - a.rank);
    return results[0];
  };
}
