import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { extractCardVersion } from "../src/core/version-utils.js";

// Local staging only. Publishing is exclusively owned by the tag workflow.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { values } = parseArgs({ options: { output: { type: "string" } } });
const metadata = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const hacs = JSON.parse(await readFile(path.join(root, "hacs.json"), "utf8"));
if (hacs.filename !== "homeii-music-flow.js") throw new Error("HACS filename must match the release entry");

// HACS can download every release attachment. Keep the promotional film on
// GitHub Pages, outside the install payload and its download failure surface.
const sources = [
  "dist/homeii-music-flow.js",
  "dist/flow-milkdrop-650.js",
  "dist/homeii-flow-icon.png",
  "dist/homeii-flow-logo-v2.png",
  "src/core/Lucide-LICENSE.txt",
  "src/core/theme/Heebo-OFL.txt",
];
const files = await Promise.all(sources.map(async source => ({
  name: path.basename(source), bytes: await readFile(path.join(root, source)),
})));
const bundle = files[0].bytes.toString("utf8");
if (!bundle.startsWith("/*! HOMEII_CARD_VERSION") || extractCardVersion(bundle) !== metadata.version) {
  throw new Error("Build the matching Vite bundle before packaging");
}
if (files.some(file => !file.bytes.length)) throw new Error("Release assets must not be empty");

let output;
if (values.output) {
  output = path.resolve(values.output);
  await mkdir(output, { recursive: true });
  if ((await readdir(output)).length) throw new Error("Release output directory must be empty");
} else {
  await mkdir(path.join(root, ".release"), { recursive: true });
  output = await mkdtemp(path.join(root, ".release", `homeii-flow-${metadata.version}-`));
}
const checksums = [];
for (const { name, bytes } of files) {
  await writeFile(path.join(output, name), bytes);
  checksums.push(`${createHash("sha256").update(bytes).digest("hex")}  ${name}`);
}
await writeFile(path.join(output, "SHA256SUMS.txt"), `${checksums.join("\n")}\n`);
console.log(`Staged ${metadata.version}: ${output}`);
console.log(`Card: ${files[0].bytes.length} bytes; total install assets: ${files.reduce((sum, file) => sum + file.bytes.length, 0)} bytes`);
