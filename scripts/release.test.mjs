import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";
import { test } from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bundle = '/*! HOMEII_CARD_VERSION = "6.2.0"; */\ncustomElements.define("fixture", class {});\n' + "/* bundled runtime */\n".repeat(6000);

async function fixture() {
  const parent = path.join(root, ".release");
  await mkdir(parent, { recursive: true });
  const dir = await mkdtemp(path.join(parent, "packaging-test-"));
  for (const subdir of ["scripts", "src/core/theme", "src/config", "src/localization", "src/sendspin-js", "docs/brand", "vendor", "dist"]) {
    await mkdir(path.join(dir, subdir), { recursive: true });
  }
  for (const name of ["release.mjs", "deploy-local.ps1"]) {
    await copyFile(path.join(root, "scripts", name), path.join(dir, "scripts", name));
  }
  await copyFile(path.join(root, "src/core/version-utils.js"), path.join(dir, "src/core/version-utils.js"));
  await writeFile(path.join(dir, "package.json"), JSON.stringify({ type: "module", version: "6.2.0" }));
  await writeFile(path.join(dir, "src/homeii-music-flow.js"), 'import "./core/dependency.js";\nconst HOMEII_CARD_VERSION = "6.2.0";');
  await writeFile(path.join(dir, "dist/homeii-music-flow.js"), bundle);
  for (const file of ["src/localization/index.js", "vendor/embla-carousel.umd.js", "docs/brand/homeii-flow-logo.svg", "docs/brand/homeii-flow-logo.png", "docs/brand/homeii-flow-icon.png", "src/homeii-flow-logo-v2.png"]) {
    await writeFile(path.join(dir, file), "fixture");
  }
  return dir;
}

test("local packaging contains only install assets with matching checksums", async () => {
  const dir = await fixture();
  await copyFile(path.join(root, "scripts/package-release.mjs"), path.join(dir, "scripts/package-release.mjs"));
  await writeFile(path.join(dir, "hacs.json"), JSON.stringify({filename: "homeii-music-flow.js"}));
  for (const file of ["dist/flow-milkdrop-650.js", "dist/homeii-flow-icon.png", "dist/homeii-flow-logo-v2.png", "src/core/Lucide-LICENSE.txt", "src/core/theme/Heebo-OFL.txt"]) {
    await writeFile(path.join(dir, file), "fixture");
  }
  const output = path.join(dir, "package");
  execFileSync(process.execPath, [path.join(dir, "scripts/package-release.mjs"), "--output", output]);
  const sums = await readFile(path.join(output, "SHA256SUMS.txt"), "utf8");
  assert.equal(sums.trim().split("\n").length, 6);
  assert.equal(await readFile(path.join(output, "homeii-music-flow.js"), "utf8"), bundle);
  assert.ok(sums.includes("  homeii-music-flow.js\n"));
  for (const line of sums.trim().split("\n")) {
    const [expected, name] = line.split("  ");
    assert.equal(createHash("sha256").update(await readFile(path.join(output, name))).digest("hex"), expected);
  }
  await assert.rejects(readFile(path.join(output, "HOMEii-Flow-Film-60s.mp4")), {code:"ENOENT"});
  assert.throws(() => execFileSync(process.execPath, [path.join(dir, "scripts/package-release.mjs"), "--output", output], {stdio:"pipe"}), /empty|exist/);
});

test("release sync without flags preserves the self-contained build", async () => {
  const dir = await fixture();
  execFileSync(process.execPath, [path.join(dir, "scripts/release.mjs")]);
  assert.equal(await readFile(path.join(dir, "dist/homeii-music-flow.js"), "utf8"), bundle);
});

test("release sync rejects an unbundled source file before changing artifacts", async () => {
  const dir = await fixture();
  const unbundled = await readFile(path.join(dir, "src/homeii-music-flow.js"));
  await writeFile(path.join(dir, "dist/homeii-music-flow.js"), unbundled);
  assert.throws(() => execFileSync(process.execPath, [path.join(dir, "scripts/release.mjs"), "--preserve-main"], { stdio: "pipe" }), /build|bundle/i);
  assert.deepEqual(await readFile(path.join(dir, "dist/homeii-music-flow.js")), unbundled);
});

test("local deployment removes stale gzip after backing it up", { skip: process.platform !== "win32" }, async () => {
  const dir = await fixture();
  const target = path.join(dir, "installed");
  await mkdir(target);
  await writeFile(path.join(target, "homeii-music-flow.js"), "old card");
  await writeFile(path.join(target, "homeii-music-flow.js.gz"), gzipSync("old card"));
  const output = execFileSync("pwsh", ["-NoProfile", "-File", path.join(dir, "scripts/deploy-local.ps1"), "-TargetDirectory", target], { encoding: "utf8" });
  assert.equal(await readFile(path.join(target, "homeii-music-flow.js"), "utf8"), bundle);
  await assert.rejects(readFile(path.join(target, "homeii-music-flow.js.gz")), { code: "ENOENT" });
  const backup = output.match(/Backup: (.+)/)[1].trim();
  assert.equal(await readFile(path.join(backup, "homeii-music-flow.js"), "utf8"), "old card");
  assert.equal(gunzipSync(await readFile(path.join(backup, "homeii-music-flow.js.gz"))).toString(), "old card");
});
