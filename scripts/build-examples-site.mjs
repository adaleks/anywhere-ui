// Builds every framework playground with the deployment base path and assembles
// the multi-framework examples site (landing page + one folder per framework).
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..");
const examples = join(repoRoot, "packages/examples");
const output = join(examples, "dist-examples");
const base = (process.env.EXAMPLES_BASE ?? "/").replace(/\/?$/, "/");

const frameworks = ["vanilla", "react", "vue", "angular", "svelte"];
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const name of frameworks) {
  const workspace = `@anywhere-ui/example-${name}`;
  const appBase = `${base}${name}/`;
  console.log(`[examples-site] building ${name} with base ${appBase}`);

  if (name === "angular") {
    execFileSync(
      npm,
      ["-w", workspace, "run", "build", "--", "--base-href", appBase],
      { cwd: repoRoot, stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, EXAMPLE_BASE: appBase } }
    );
  } else {
    execFileSync(npm, ["-w", workspace, "run", "build"], {
      cwd: repoRoot,
      stdio: "inherit",
      shell: process.platform === "win32",
      env: { ...process.env, EXAMPLE_BASE: appBase },
    });
  }

  const source = join(examples, name, "dist", name === "angular" ? "angular/browser" : "");
  if (!existsSync(source)) {
    throw new Error(`[examples-site] build output missing for ${name}: ${source}`);
  }
  cpSync(source, join(output, name), { recursive: true });
}

// landing page
const landing = join(examples, "site/index.html");
cpSync(landing, join(output, "index.html"));

// keep GitHub Pages from running Jekyll on the deployment branch
writeFileSync(join(output, ".nojekyll"), "");

const packageJson = JSON.parse(
  readFileSync(join(repoRoot, "package.json"), "utf8")
);
console.log(`[examples-site] done: ${output} (${packageJson.name})`);
