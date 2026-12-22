// Run after uploading the signed release asset. No upload or deployment happens here.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const path = new URL("../src/app/android-builds.json", import.meta.url);
const metadata = JSON.parse(await readFile(path, "utf8"));
const build = metadata.builds[0];
const response = await fetch(build.url, { signal: AbortSignal.timeout(120000) });
assert.equal(response.status, 200, "GitHub APK is not available. Keeping the current download.");
const hash = createHash("sha256");
let size = 0;
for await (const chunk of response.body) {
  size += chunk.length;
  assert.ok(size <= build.bytes, "Unexpected APK size");
  hash.update(chunk);
}
assert.equal(size, build.bytes);
assert.equal(hash.digest("hex"), build.sha256, "APK checksum mismatch");
metadata.published = build.version;
await writeFile(path, JSON.stringify(metadata, null, 2) + "\n");
console.log("Verified download selected for the next website build:", build.version);
