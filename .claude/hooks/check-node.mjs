// SessionStart hook: warns when the shell's Node is not the version in .nvmrc.
// Angular 22 / lerna 10 need Node 26 here; a stale Node 20 produces confusing
// engine and build errors. Output goes to stdout as session context.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let wanted = "";
try {
  wanted = readFileSync(join(root, ".nvmrc"), "utf8").trim().replace(/^v/, "");
} catch {
  process.exit(0);
}

const current = process.versions.node;
if (wanted && current.split(".")[0] !== wanted.split(".")[0]) {
  const msg =
    `Node ${current} is active, but this repo expects Node ${wanted} (.nvmrc). ` +
    `Ask the user to run \`nvm use ${wanted}\` in a terminal (nvm-windows switches the ` +
    `global symlink) before building or testing; npm install/build/tests may fail otherwise.`;
  console.log(
    JSON.stringify({
      systemMessage: `⚠ Node ${current} active — repo expects ${wanted}. Run: nvm use ${wanted}`,
      hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: msg },
    }),
  );
}
