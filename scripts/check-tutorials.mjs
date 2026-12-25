// Run with the website running locally and Playwright + Chrome installed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const base = "http://127.0.0.1:" + (process.env.QA_PORT || "3448");
const tutorials = { installation: 5, "sha-256": 5, walkthrough: 8 };
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });

try {
  const page = await browser.newPage({ isMobile: true, hasTouch: true });
  page.setDefaultTimeout(10000);
  for (const prefix of ["/fil", ""]) {
    // Navigate in-app so cached players remain mounted, unlike page.goto().
    await page.goto(base + prefix + "/tutorials/installation");
    for (const slug of ["installation", "sha-256", "walkthrough"]) {
      const path = prefix + "/tutorials/" + slug;
      if (slug !== "installation") {
        await page.locator('main nav a:visible[href="' + path + '"]').tap();
        await page.waitForURL(base + path);
      }
      await page.locator("main video:visible + button").tap();
      await page.waitForFunction(() =>
        [...document.querySelectorAll("video")].some(v => v.offsetWidth && v.currentTime > 0.2)
      );
      assert.equal(await page.locator("video").evaluateAll(videos =>
        videos.filter(v => !v.paused).length
      ), 1, path + " has overlapping playback");
    }
    await page.locator("main a.button-primary:visible").tap();
    await page.waitForURL(base + prefix + "/how-it-works#walkthrough");
    await page.waitForFunction(() => [...document.querySelectorAll("video")].every(v => v.paused));

    for (const [slug, count] of Object.entries(tutorials)) {
      const url = base + prefix + "/tutorials/" + slug;
      const response = await page.goto(url);
      assert.equal(response.status(), 200, url);
      await page.evaluate(() => document.fonts.ready);
      const video = page.locator("main video");
      const play = page.getByRole("button", { name: /Panoorin|Play video/ });
      const chapters = page.locator("main ol button");
      assert.equal(await chapters.count(), count);
      for (const [width, height] of [[568, 320], [820, 360], [915, 412], [320, 568], [390, 844]]) {
        await page.setViewportSize({ width, height });
        const rect = await video.boundingBox();
        const button = await play.boundingBox();
        assert.ok(button.y >= rect.y && button.y + button.height <= rect.y + rect.height - 44,
          url + " play button overlaps controls at " + width);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), url);
      }

      // Seek before playback to test preload="none", then jump backwards.
      for (let i = count - 1; i >= 0; i--) {
        await chapters.nth(i).tap();
        await page.waitForFunction(index => {
          const player = document.querySelector("main video");
          const chapter = document.querySelectorAll("main ol button")[index];
          const [minutes, seconds] = chapter.querySelector("span").textContent.split(":").map(Number);
          return chapter.getAttribute("aria-current") === "time" && !player.paused &&
            !player.seeking && player.readyState >= 2 &&
            Math.abs(player.currentTime - (60 * minutes + seconds)) < 2;
        }, i);
      }
      await video.evaluate(player => player.pause());
      await page.locator("main summary").tap();
      assert.equal(await page.locator("main details section:visible").count(), count);
      console.log(url, count, "chapter jumps passed");
    }
  }
} finally {
  await browser.close();
}
