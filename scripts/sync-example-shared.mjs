// Copies the shared playground metadata and styles into each example app.
// The examples are shipped independently, so they cannot import files from a
// sibling package at build time.
import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..");
const shared = join(repoRoot, "packages/examples/shared");
const examples = ["vanilla", "react", "vue", "angular", "svelte"];

for (const name of examples) {
  const target = join(repoRoot, "packages/examples", name, "src/shared");
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  for (const file of readdirSync(shared)) {
    copyFileSync(join(shared, file), join(target, file));
  }
  console.log(`[examples] shared playground files -> ${name}`);
}
