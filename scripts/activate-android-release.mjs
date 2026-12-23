// Run only after release approval. This script never uploads or deploys.
import { readFile, writeFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const path = new URL("../src/app/android-builds.json", import.meta.url);
const metadata = JSON.parse(await readFile(path, "utf8"));
const build = metadata.builds[0];
const repo = "Clarence140/RESCUENETWEB";
const tag = "v" + build.version;
const filename = "RescueNet-Android-" + tag + "-release.apk";
assert.ok(build.bytes > 0 && /^[a-f0-9]{64}$/.test(build.sha256));
assert.equal(build.url, `https://github.com/${repo}/releases/download/${tag}/${filename}`);

async function verify(stream) {
  const hash = createHash("sha256");
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    assert.ok(size <= build.bytes, "Unexpected APK size");
    hash.update(chunk);
  }
  assert.equal(size, build.bytes, "Incomplete APK");
  assert.equal(hash.digest("hex"), build.sha256, "APK checksum mismatch");
}

const args = process.argv.slice(2);
if (args.length === 2 && args[0] === "--check-local") {
  await verify(createReadStream(args[1]));
  console.log("Local APK size and SHA-256 match. No activation.");
} else {
  assert.equal(args.length, 0, "Expected no arguments or --check-local <apk>");
  const info = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, {
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(info.status, 200, "Public release unavailable. Download unchanged.");
  const release = await info.json();
  assert.ok(release.tag_name === tag && !release.draft && !release.prerelease && release.published_at);
  const asset = release.assets.find(entry => entry.name === filename);
  assert.ok(asset && asset.state === "uploaded", "Missing release APK");
  assert.equal(asset.browser_download_url, build.url);
  assert.equal(asset.size, build.bytes);
  const response = await fetch(build.url, { signal: AbortSignal.timeout(180000) });
  assert.equal(response.status, 200, "GitHub APK unavailable. Download unchanged.");
  await verify(response.body);
  build.date = new Date(release.published_at).toISOString().slice(0, 10);
  metadata.published = build.version;
  await writeFile(path, JSON.stringify(metadata, null, 2) + "\n");
  console.log("Verified download selected for the next website build:", build.version);
}
