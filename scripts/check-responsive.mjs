// Run with the local site running, Playwright, Chrome and axe-core available.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const axe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const base = "http://127.0.0.1:" + (process.env.QA_PORT || "3440");
const sizes = [
  [320, 640],
  [390, 844],
  [667, 375],
  [768, 1024],
  [1024, 768],
  [1440, 900],
];
const failures = [];
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
try {
  for (const prefix of ["", "/fil"]) {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(10000);
    page.on("pageerror", (e) => failures.push([page.url(), e.message]));
    for (const slug of ["", "/how-it-works", "/updates", "/download", "/hotline-sources", "/feedback"]) {
      const path = prefix + slug || "/";
      const response = await page.goto(base + path, { waitUntil: "networkidle", timeout: 60000 });
      assert.equal(response.status(), 200, path);
      assert.equal(await page.locator("html").getAttribute("lang"), prefix ? "fil" : "en");
      assert.equal(await page.locator("main h1").count(), 1, path);
      const alternate = await page
        .locator(".language-switch a:not([aria-current])")
        .getAttribute("href");
      assert.equal(alternate, (prefix ? "" : "/fil") + slug || "/", path);
      await page.evaluate(axe);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (overflow > 0) failures.push([path, width, "horizontal overflow", overflow]);
        if (width === 390 || width === 1440) {
          const errors = await page.evaluate(async () => {
            const result = await window.axe.run(document, {
              runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
            });
            return result.violations.map((v) => [v.id, v.nodes.length, v.nodes[0].target]);
          });
          if (errors.length) failures.push([path, width, errors]);
        }
        if (width === 667) {
          const menu = page.locator(".menu-button");
          await menu.focus();
          await page.keyboard.press("Enter");
          await page.locator("#main-navigation a").first().waitFor();
          await page.keyboard.press("Escape");
          await page.locator("#main-navigation").waitFor({ state: "hidden" });
          assert.ok(await menu.evaluate((el) => document.activeElement === el));
        }
      }
      console.log(path, "checked");
    }
    await page.close();
  }
  assert.deepEqual(failures, []);
  console.log("72 layouts and 24 axe scans passed");
} finally {
  await browser.close();
}
