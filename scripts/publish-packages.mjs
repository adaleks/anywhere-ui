#!/usr/bin/env node
// Publishes the AnywhereUI packages of a release to npm, one at a time and in dependency order
// (#436). Each publish writes npm's full output to a log file and must exit with 0, and the next
// package only starts once the registry serves the version (its manifest and tarball): the
// bindings depend on `@anywhere-ui/core@^<version>`, so a core that failed to publish must stop
// the release before they go out.
//
//   node scripts/publish-packages.mjs [--dry-run] [--otp <code>] [--log-dir <dir>]
//
// A package whose version the registry already serves is skipped, so the script can run again
// after a failure. Publishing is irreversible: run it only after the maintainer confirms it.

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};
const dryRun = flag("--dry-run");
const otp = option("--otp");
const logDir = resolve(option("--log-dir") ?? join(root, ".publish-logs"));
const REGISTRY = "https://registry.npmjs.org";
const WAIT_MS = 15 * 60_000;
const POLL_MS = 15_000;

// Dependency order: core first, migrate before angular (which depends on it). Angular is published
// from the ng-packagr output.
const PACKAGES = [
  "packages/core",
  "packages/migrate",
  "packages/react",
  "packages/vue",
  "packages/svelte",
  "packages/angular/dist/anywhere-ui",
];

const manifest = (folder) => JSON.parse(readFileSync(join(root, folder, "package.json"), "utf8"));
const version = manifest("packages/core").version;
const fail = (message) => {
  console.error(`[publish] ✗ ${message}`);
  process.exit(1);
};

// The registry answers from a cache: ask for a fresh copy every time.
const fresh = (url) => `${url}${url.includes("?") ? "&" : "?"}t=${Date.now()}`;
const served = async (name) => {
  const response = await fetch(fresh(`${REGISTRY}/${name.replace("/", "%2f")}`), {
    headers: { accept: "application/vnd.npm.install-v1+json", "cache-control": "no-cache" },
  });
  if (response.status === 404) return false;
  if (!response.ok) throw new Error(`${name}: registry answered ${response.status}`);
  const tarball = (await response.json()).versions?.[version]?.dist?.tarball;
  if (!tarball) return false;
  return (await fetch(fresh(tarball), { method: "HEAD" })).ok;
};

for (const folder of PACKAGES) {
  const pkg = manifest(folder);
  if (pkg.version !== version) fail(`${pkg.name} is ${pkg.version}, core is ${version}: bump every package first`);
}

mkdirSync(logDir, { recursive: true });
const npm = process.env.npm_execpath ? [process.execPath, process.env.npm_execpath] : ["npm"];
const cache = join(root, ".npm-cache");

console.log(`[publish] ${dryRun ? "dry run of" : "publishing"} ${version}: ${PACKAGES.length} packages, logs in ${logDir}`);
for (const folder of PACKAGES) {
  const { name } = manifest(folder);
  if (!dryRun && (await served(name))) {
    console.log(`[publish] - ${name}@${version} is already on the registry, skipped`);
    continue;
  }
  const command = [...npm.slice(1), "publish", "--cache", cache, ...(dryRun ? ["--dry-run"] : []), ...(otp ? ["--otp", otp] : [])];
  // No output filter: the whole output goes to the log, and npm's own exit code decides.
  const result = spawnSync(npm[0], command, { cwd: join(root, folder), encoding: "utf8", shell: npm.length === 1 });
  const log = join(logDir, `${name.replace("@anywhere-ui/", "")}-${version}${dryRun ? "-dry-run" : ""}.log`);
  writeFileSync(log, `${result.stdout ?? ""}${result.stderr ?? ""}${result.error ? `\n${result.error.stack}` : ""}`);
  if (result.status !== 0) {
    const errors = `${result.stdout}${result.stderr}`.split("\n").filter((line) => /npm error|ERR!/i.test(line));
    fail(`${name}@${version}: npm publish exited with ${result.status ?? result.signal}\n  ${errors.slice(0, 8).join("\n  ")}\n  full log: ${log}`);
  }
  if (dryRun) {
    console.log(`[publish] ✓ ${name}@${version} (dry run)`);
    continue;
  }
  // npm exited with 0: wait until the registry serves the version before the next package.
  const deadline = Date.now() + WAIT_MS;
  while (!(await served(name))) {
    if (Date.now() > deadline) fail(`${name}@${version}: published, but the registry does not serve it after ${WAIT_MS / 60_000} minutes`);
    await new Promise((done) => setTimeout(done, POLL_MS));
  }
  console.log(`[publish] ✓ ${name}@${version} is on the registry`);
}
console.log(`[publish] OK: ${PACKAGES.length} packages at ${version}${dryRun ? " (dry run)" : ""}`);
