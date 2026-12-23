import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";

const { chromium } = createRequire(import.meta.url)("playwright");
const base = "http://127.0.0.1:" + (process.env.QA_PORT || "3440");
const metadata = JSON.parse(readFileSync("src/app/android-builds.json", "utf8"));
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
try {
  for (const [width, prefix] of [[390, "/fil"], [1440, ""]]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 500 });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const home = await page.goto(base + prefix + "/", { waitUntil: "networkidle" });
    assert.equal(home.headers()["x-content-type-options"], "nosniff");
    const team = page.locator("main button[aria-pressed]");
    assert.equal(await team.count(), 5);
    for (const button of await team.all()) {
      if (width < 500) await button.tap();
      else await button.hover();
      await page.locator("main button[aria-pressed=true]").waitFor();
      assert.equal(await button.getAttribute("aria-pressed"), "true");
    }
    await page.keyboard.press("Escape");
    await page.locator("main [aria-pressed=true]").waitFor({ state: "hidden" });
    await page.locator('main a[href$="#walkthrough"]').click();
    const tour = page.locator("#walkthrough");
    await tour.waitFor();
    for (const step of await tour.locator("[aria-pressed]").all()) {
      await step.click();
      assert.equal(await step.getAttribute("aria-pressed"), "true");
      await tour.locator("img").evaluateAll(images => Promise.all(images.map(image => image.decode())));
    }
    const boxes = page.locator("#go-bag input");
    assert.equal(await boxes.count(), 8);
    await boxes.first().check();
    await page.reload();
    await page.locator("#go-bag input:checked").waitFor();
    await page.goto(base + prefix + "/download", { waitUntil: "networkidle" });
    if (!metadata.published) {
      assert.equal(await page.locator('form[action="/api/download"], input[type="file"]').count(), 0);
      assert.deepEqual(errors, []);
      await page.close();
      console.log(width, "passed with downloads pending");
      continue;
    }
    assert.ok((await page.locator('form[action="/api/download"] button').textContent()).includes(metadata.published));
    const requests = [];
    page.on("request", req => requests.push(req.method()));
    const file = page.locator('input[type="file"]');
    if (process.argv[2]) {
      for (const build of metadata.builds) {
        await file.setInputFiles(resolve(process.argv[2], build.url.split("/").pop()));
        await page.locator("#verify [data-state=match] code").filter({ hasText: build.sha256 }).waitFor();
      }
    }
    await file.setInputFiles({ name: "invalid.apk", mimeType: "application/octet-stream", buffer: Buffer.from("invalid") });
    await page.locator("#verify [data-state=unknown]").waitFor();
    assert.deepEqual(requests, []);
    assert.deepEqual(errors, []);
    console.log(width, "passed", process.argv[2] ? "with local APKs" : "without local APKs");
    await page.close();
  }
} finally {
  await browser.close();
}
