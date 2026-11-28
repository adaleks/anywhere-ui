// Copies the Stencil loader and lazy chunks into the app's public folder so
// `/loader/index.es2017.js` can bootstrap the custom elements outside the
// Angular bundle (bundling the loader duplicates the Stencil runtime).
import { cpSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const core = join(here, "../../../../node_modules/@anywhere-ui/core");
const target = join(here, "../public");

const copies = [
  [join(core, "loader"), join(target, "loader")],
  [join(core, "dist/esm"), join(target, "dist/esm")],
];

for (const [source, destination] of copies) {
  if (!existsSync(source)) {
    console.warn("[examples] " + source + " not found, run `npm run build.core` first");
    process.exit(0);
  }
  rmSync(destination, { recursive: true, force: true });
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(source, destination, { recursive: true });
}

console.log("[examples] copied @anywhere-ui/core loader + lazy chunks to public/");
