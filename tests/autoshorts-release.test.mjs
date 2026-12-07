import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = path => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("integrated HanTool features have no standalone listings or release assets", () => {
  const catalog = read("../app/data.ts");
  const releases = read("../app/releases.ts");
  const searchHome = read("../public/seo-home-lite.html");
  for (const [slug, repo] of [
    ["autoshorts", "AutoShorts"],
    ["alfred-navermap", "Alfred-NaverMap"],
    ["cleanusb", "CleanUSB-MacOS"],
  ]) {
    assert.ok(!catalog.includes(`slug: "${slug}"`));
    assert.ok(!releases.includes(`repo: "${repo}"`));
    assert.ok(!searchHome.includes(`href="/apps/${slug}"`));
  }
});
