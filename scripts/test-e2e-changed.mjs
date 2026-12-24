// Repeats the Playwright e2e tests a change touches, so a timing bug fails on the
// pull request that adds it instead of on `main` days later (#358 passed its PR and
// first failed in an unrelated one). A flaky test gets many chances to fail here; this
// raises the odds but proves nothing, so timing-sensitive tests must also make the
// race deterministic (see "Timing-sensitive tests" in AGENTS.md).
//
// Selected test files, from the files changed since the merge base with the base
// branch (committed, staged, unstaged and untracked):
// - every changed `*.e2e.ts` under packages/core/src;
// - for a changed file under packages/core/src/components, the e2e files in the
//   closest test/ folder (the component's, or the showcase demo's), plus the demo
//   tests of that component (app-showcase/pages/<name>/**);
// - the e2e files of a changed shared utility (utils/<x>.ts → utils/test/<x>*.e2e.ts).
//
// Each test runs `--repeat` times (default 10). A change that touches many tests
// (a toolchain upgrade, a shared refactor) lowers the count so the run stays
// within about RUN_BUDGET test runs, but never below MIN_REPEAT; the regular e2e
// job still runs the whole suite once.
//
// Then the same tests run once more with slow frames (every requestAnimationFrame
// callback 50ms later, `E2E_SLOW_FRAMES` in utils/test/playwright.ts): work a
// component defers to a frame lands after the input that follows it, which
// exposes races that repetition alone rarely hits (#361).
//
// Usage: node scripts/test-e2e-changed.mjs [--base <ref>] [--repeat <n>] [--slow-frames <ms>] [--list]
//   --base         branch or commit to compare with (default origin/main, or E2E_BASE)
//   --repeat       runs per test (default 10, or E2E_REPEAT)
//   --slow-frames  frame delay of the extra run (default 50; 0 skips the run)
//   --list         print the selected files and exit
// Locally, the Stencil dev server must be running (npm start), as for test:e2e.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RUN_BUDGET = 3000;
const MIN_REPEAT = 3;

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const core = join(root, "packages/core");
const src = "packages/core/src/";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const base = option("base", process.env.E2E_BASE || "origin/main");
const repeat = Number(option("repeat", process.env.E2E_REPEAT || 10));
if (!Number.isInteger(repeat) || repeat < 1) {
  console.error(`[e2e:changed] --repeat must be a positive integer, got "${repeat}".`);
  process.exit(1);
}
const slowFrames = Number(option("slow-frames", 50));
if (!Number.isInteger(slowFrames) || slowFrames < 0) {
  console.error(`[e2e:changed] --slow-frames must be a whole number of milliseconds, got "${slowFrames}".`);
  process.exit(1);
}

const git = (...gitArgs) => execFileSync("git", gitArgs, { cwd: root, encoding: "utf8" });
const lines = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);

let mergeBase;
try {
  mergeBase = git("merge-base", base, "HEAD").trim();
} catch {
  console.error(`[e2e:changed] Cannot find the merge base with "${base}". Fetch it or pass --base <ref>.`);
  process.exit(1);
}
const changed = new Set([
  ...lines(git("diff", "--name-only", mergeBase)),
  ...lines(git("ls-files", "--others", "--exclude-standard")),
]);

const isE2e = (path) => path.endsWith(".e2e.ts");
const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? walk(path) : [path];
      })
    : [];
const toRepoPath = (path) => relative(root, path).split(sep).join("/");

const components = join(core, "src/components");
const selected = new Set();
const addTests = (dir) => {
  for (const file of walk(dir)) if (isE2e(file)) selected.add(toRepoPath(file));
};
for (const path of changed) {
  if (!path.startsWith(src)) continue;
  const rest = path.slice(src.length);
  if (isE2e(path) && existsSync(join(root, path))) selected.add(path);

  if (rest.startsWith("components/")) {
    // The closest folder with a test/ folder: the component itself, or one
    // showcase demo (app-showcase/pages/<component>/<demo>/).
    let dir = dirname(join(root, path));
    while (dir.startsWith(components) && !existsSync(join(dir, "test"))) dir = dirname(dir);
    if (dir.startsWith(components) && dir !== components) addTests(join(dir, "test"));
    // A component change also runs the demos that show it.
    const component = rest.match(/^components\/([^/]+)\//)[1];
    if (component !== "app-showcase") addTests(join(components, "app-showcase/pages", component));
  }

  const utility = rest.match(/^utils\/([^/]+)\.tsx?$/);
  if (utility) {
    for (const file of walk(join(core, "src/utils/test"))) {
      const name = file.split(sep).pop();
      if (isE2e(name) && name.startsWith(`${utility[1]}.`)) selected.add(toRepoPath(file));
    }
  }
}

const files = [...selected].sort();
if (files.length === 0) {
  console.log(`[e2e:changed] No e2e tests are affected by the changes since ${base}.`);
  process.exit(0);
}
console.log(`[e2e:changed] ${files.length} e2e file(s) affected by the changes since ${base}:`);
for (const file of files) console.log(`  ${file}`);
if (args.includes("--list")) process.exit(0);

// Playwright resolves the paths from packages/core (its config lives there).
const testArgs = files.map((file) => file.slice("packages/core/".length));
const cli = createRequire(join(core, "package.json")).resolve("@playwright/test/cli");
const playwright = (extra, env = {}) =>
  spawnSync(process.execPath, [cli, "test", ...testArgs, ...extra], {
    cwd: core,
    encoding: "utf8",
    env: { ...process.env, ...env },
    stdio: extra.includes("--list") ? "pipe" : "inherit",
  });

const listed = playwright(["--list"]);
const total = Number(/Total: (\d+) tests?/.exec(listed.stdout ?? "")?.[1]);
if (listed.status !== 0 || !total) {
  process.stdout.write(listed.stdout ?? "");
  process.stderr.write(listed.stderr ?? "");
  console.error("[e2e:changed] Playwright could not list the selected tests.");
  process.exit(listed.status || 1);
}
const runs = Math.max(MIN_REPEAT, Math.min(repeat, Math.floor(RUN_BUDGET / total)));
if (runs < repeat) {
  console.log(`[e2e:changed] ${total} tests: ${runs} runs each instead of ${repeat}, to stay within about ${RUN_BUDGET} test runs.`);
}
console.log(`[e2e:changed] Running ${total} tests ${runs} times each.`);

const repeated = playwright(["--repeat-each", String(runs)]);
let slow = { status: 0 };
if (slowFrames) {
  console.log(`[e2e:changed] Running ${total} tests once with slow frames (${slowFrames}ms per animation frame).`);
  slow = playwright([], { E2E_SLOW_FRAMES: String(slowFrames) });
}
const failed = [repeated.status !== 0 && "repeated run", slow.status !== 0 && "slow-frames run"].filter(Boolean);
if (failed.length) console.error(`[e2e:changed] Failed: ${failed.join(", ")}.`);
process.exit(failed.length ? 1 : 0);
