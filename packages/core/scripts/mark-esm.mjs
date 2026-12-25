// Runs after `stencil build`: tells Node which build output is an ES module.
//
// `@anywhere-ui/core` has no `"type": "module"` (the CommonJS files `dist/cjs`,
// `dist/index.cjs.js`, `loader/index.cjs.js` and `hydrate/index.js` use `.js`), so
// Node parsed every ES module file as CommonJS first, failed, parsed it again as
// an ES module and printed `MODULE_TYPELESS_PACKAGE_JSON` (SvelteKit's Node
// server, any app that loads core without bundling it).
//
// - The folders that hold only ES modules get a `package.json` with
//   `"type": "module"`. It repeats nothing else from the package `package.json`
//   (no `sideEffects` is declared there either), so bundlers treat the files the
//   same way as before.
// - `dist/index.js` and `loader/index.js` sit next to a CommonJS file, so their
//   folder cannot be marked: the `exports` map sends `import` to
//   `dist/esm/index.js` (the module `dist/index.js` re-exports) and to
//   `loader/index.mjs`, a copy of `loader/index.js` written here.
//
// `scripts/test-ssr.mjs` fails when a Node import of the package prints the warning.
import { copyFileSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const core = join(dirname(fileURLToPath(import.meta.url)), "..");
const ES_MODULE_FOLDERS = ["dist/esm", "dist/components", "dist/collection"];

for (const folder of ES_MODULE_FOLDERS) {
  const dir = join(core, folder);
  if (!existsSync(dir)) {
    console.error(`[mark-esm] ${folder} is missing: run it after a production stencil build.`);
    process.exit(1);
  }
  writeFileSync(join(dir, "package.json"), `${JSON.stringify({ type: "module" }, null, 2)}\n`);
}

const loader = join(core, "loader/index.js");
if (!existsSync(loader)) {
  console.error("[mark-esm] loader/index.js is missing: run it after a production stencil build.");
  process.exit(1);
}
copyFileSync(loader, join(core, "loader/index.mjs"));

console.log(`[mark-esm] marked ${ES_MODULE_FOLDERS.join(", ")} as ES modules, wrote loader/index.mjs`);
