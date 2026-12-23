import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const baseline = "49eed08792fe4404bd3e2a5cf9bfaa3c410da17c113eac3a47a11ba685458cd5"; // Phase 14, including download and tour APIs
const base = "http://127.0.0.1:" + (process.env.QA_PORT || "3440");
const snapshot = "src/app/hotline-sources/snapshot.json";
const { records, areas } = JSON.parse(readFileSync(snapshot, "utf8"));
assert.equal(areas.length, 779);
assert.equal(records.length, 3532);
const protectedFiles = [
  snapshot, "src/app/hotline-sources/directory.tsx", "src/app/(english)/cwcadmin",
  "src/app/(english)/feedback", "src/app/fil/feedback", "src/app/feedback-*",
  "src/lib", "src/app/api", "firestore.rules", "public/feedback-thank-you.json",
];
const changed = execFileSync("git", ["diff", "--name-only", baseline, "--", ...protectedFiles], { encoding: "utf8" });
assert.equal(changed, "", "Review changes to protected files: " + changed);
console.log("Protected tracked files unchanged. Snapshot:", areas.length, "areas,", records.length, "records.");

const { chromium } = createRequire(import.meta.url)("playwright");
const output = resolve(process.argv[2] || ".next/redesign-check");
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const errors = [];
try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    page.setDefaultTimeout(8000);
    page.on("pageerror", error => errors.push(page.url() + " " + error.message));
    for (const lang of ["en", "fil"]) {
      const prefix = lang === "fil" ? "/fil" : "";
      for (const slug of ["", "how-it-works", "download", "updates", "feedback", "hotline-sources"]) {
        const route = prefix + (slug ? "/" + slug : "") || "/";
        const response = await page.goto(base + route);
        assert.equal(response.status(), 200, route);
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        await page.locator("main h1").waitFor();
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator(".footer-feedback a").getAttribute("href"), prefix + "/feedback");
        if (slug === "feedback") await page.locator("#feedback").waitFor();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Overflow: " + route);
        await page.screenshot({ path: resolve(output, lang + "-" + (slug || "home") + "-" + width + ".jpg"),
          fullPage: true, quality: 80, animations: "disabled" });
        console.log(width, route);
        if (slug === "hotline-sources") await checkDirectory(page, width);
      }
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

async function checkDirectory(page, width) {
  const rows = page.locator(".hotline-table tbody tr");
  const summary = page.locator(".directory-count");
  const search = page.locator('input[type="search"]');
  const toggle = page.locator(".directory-filter-toggle");
  if (await toggle.isVisible()) await toggle.click();
  const filters = page.locator(".directory-selects select");
  const sizes = page.locator(".directory-filter-actions select");
  assert.equal(await page.locator(".hotline-table thead th").count(), 5);
  assert.equal(await rows.count(), 24);
  assert.deepEqual(await sizes.locator("option").allTextContents(), ["10", "24", "50", "100"]);
  await search.fill("no-such-hotline-xyz");
  await rows.first().waitFor({ state: "detached" });
  await search.fill(records[0].numbers[0]);
  await rows.first().waitFor();
  assert.ok((await rows.first().innerText()).includes(records[0].name));
  await search.fill("");
  const sample = records.find(r => r.province && r.locality);
  for (const [i, value] of [sample.region, sample.province, sample.locality, sample.service].entries()) {
    await filters.nth(i).selectOption(value);
  }
  const count = records.filter(r => ["region", "province", "locality", "service"].every(k => r[k] === sample[k])).length;
  assert.equal(parseInt(await summary.textContent()), count);
  await page.locator(".directory-reset").click();
  await sizes.selectOption("100");
  if (width === 390) {
    const table = page.locator(".hotline-table-scroll");
    assert.ok(await table.evaluate(el => {
      el.scrollLeft = el.scrollWidth;
      const moved = el.scrollLeft > 0;
      el.scrollLeft = 0;
      return moved;
    }), "Mobile table should scroll horizontally");
  }
  const localized = await page.locator("html").getAttribute("lang") === "fil" ? {
    Crime: "Pulis", Fire: "Sunog", "Medical Emergency": "Medical emergency",
    "Power & Utilities": "Kuryente at iba pang utility", Rescue: "Rescue", Roadside: "Tulong sa kalsada",
  } : {};
  for (let start = 0; start < records.length; start += 100) {
    const n = start / 100 + 1;
    if (n > 1) await page.locator('button[aria-label="Page ' + n + '"]').click();
    await page.locator('button[aria-current="page"][aria-label="Page ' + n + '"]').waitFor();
    const actual = await rows.evaluateAll(items => items.map(row => [
      row.cells[0].firstChild.textContent,
      row.cells[1].querySelector("strong").textContent,
      row.cells[2].textContent,
      Array.from(row.querySelectorAll(".hotline-numbers li"), el => el.textContent),
      Array.from(row.querySelectorAll("a"), el => el.getAttribute("href")),
    ]));
    const expected = records.slice(start, start + 100).map(r => [
      r.name,
      r.locality || r.province || r.region,
      localized[r.service] ?? r.service,
      r.numbers,
      r.sources.map(s => s.url),
    ]);
    assert.deepEqual(actual, expected, "Directory row mismatch on page " + n);
  }
}
