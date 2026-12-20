// Copies the shared playground metadata and styles into each example app and
// keeps the examples' package/display version in sync with @anywhere-ui/core.
// The examples are shipped independently, so they cannot import files from a
// sibling package at build time.
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateExampleApi } from "./generate-example-api.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..");
const shared = join(repoRoot, "packages/examples/shared");
const examples = ["vanilla", "react", "vue", "angular", "svelte"];
const corePackage = JSON.parse(
  readFileSync(join(repoRoot, "packages/core/package.json"), "utf8")
);
const version = corePackage.version;

await generateExampleApi();

for (const name of examples) {
  const exampleRoot = join(repoRoot, "packages/examples", name);
  const target = join(exampleRoot, "src/shared");
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  for (const file of readdirSync(shared)) {
    copyFileSync(join(shared, file), join(target, file));
  }

  // Generated version module used by the hero chip in each example.
  writeFileSync(
    join(target, "version.js"),
    `export const APP_VERSION = ${JSON.stringify(version)};\n`,
    "utf8"
  );
  writeFileSync(
    join(target, "version.d.ts"),
    "export declare const APP_VERSION: string;\n",
    "utf8"
  );

  // Keep the example package versions aligned with the core release.
  const packagePath = join(exampleRoot, "package.json");
  const pkg = JSON.parse(readFileSync(packagePath, "utf8"));
  if (pkg.version !== version) {
    pkg.version = version;
    writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
  }

  console.log(`[examples] shared playground files -> ${name} (v${version})`);
}
