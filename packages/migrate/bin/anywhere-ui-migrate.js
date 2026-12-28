#!/usr/bin/env node
// npx @anywhere-ui/migrate [paths…] [--dry-run] [--check] [--json]

import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { GUIDE, IGNORED_DIRECTORIES, isSupportedFile, migrateSource, setsDeviceMode } from "../src/index.js";

const HELP = `Usage: npx @anywhere-ui/migrate [paths...] [options]

Rewrites the AnywhereUI names deprecated in 0.13.0 (events, CSS parts, props and methods) in
your HTML, JavaScript, TypeScript, React, Vue, Angular, Svelte and CSS files, and lists what
needs a hand. Paths default to the current folder; node_modules and build output are skipped.
Run it on a clean working tree, so you can review the changes with your version control.

Options:
  -n, --dry-run   show the changes without writing them
      --check     like --dry-run, and exit with 1 when a file would change (for CI)
      --json      print the changes and reports as JSON
  -h, --help      show this help
  -v, --version   show the version

Guide: ${GUIDE}`;

const args = process.argv.slice(2);
const flag = (...names) => names.some((name) => args.includes(name));
if (flag("-h", "--help")) {
  console.log(HELP);
  process.exit(0);
}
if (flag("-v", "--version")) {
  console.log(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version);
  process.exit(0);
}
const unknown = args.filter((arg) => arg.startsWith("-") && !["-n", "--dry-run", "--check", "--json"].includes(arg));
if (unknown.length) {
  console.error(`Unknown option ${unknown[0]}\n\n${HELP}`);
  process.exit(2);
}
const check = flag("--check");
const dryRun = check || flag("-n", "--dry-run");
const json = flag("--json");
const roots = args.filter((arg) => !arg.startsWith("-"));
const cwd = process.cwd();

/** The supported files under `path`, without dependencies and build output. */
function* files(path) {
  let stats;
  try {
    stats = statSync(path);
  } catch {
    console.error(`Not found: ${path}`);
    process.exitCode = 2;
    return;
  }
  if (stats.isFile()) {
    if (isSupportedFile(path)) yield path;
    return;
  }
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRECTORIES.has(entry.name)) yield* files(join(path, entry.name));
    } else if (entry.isFile() && isSupportedFile(entry.name)) {
      yield join(path, entry.name);
    }
  }
}

const display = (path) => relative(cwd, path).split("\\").join("/") || path;
const results = [];
let usesAnywhereUI = false;
let deviceModeSet = false;
for (const root of roots.length ? roots : ["."]) {
  for (const path of files(resolve(root))) {
    const source = readFileSync(path, "utf8");
    const result = migrateSource(source, display(path));
    if (/@anywhere-ui\/|<any-|<Any[A-Z]/.test(source)) usesAnywhereUI = true;
    if (setsDeviceMode(source)) deviceModeSet = true;
    if (!result.changes.length && !result.reports.length) continue;
    if (result.code !== source && !dryRun) writeFileSync(path, result.code);
    results.push({ file: display(path), source, ...result });
  }
}

const changes = results.flatMap((result) => result.changes);
const reports = results.flatMap((result) => result.reports);
const changedFiles = results.filter((result) => result.code !== result.source);
const deviceModeNote =
  usesAnywhereUI && !deviceModeSet
    ? `1.0.0 makes deviceMode "auto" the default: phones and touch-only devices get the touch presentation. Call setupConfig({ deviceMode: "desktop" }) to keep the desktop one (${GUIDE}#device-mode).`
    : "";

if (json) {
  console.log(
    JSON.stringify(
      {
        written: !dryRun,
        changes: changes.map(({ note, ...change }) => change),
        reports,
        notes: [...new Set(changes.map((change) => change.note).filter(Boolean))],
        deviceMode: deviceModeNote,
      },
      null,
      2
    )
  );
} else {
  for (const result of changedFiles) {
    console.log(`\n${result.file}: ${result.changes.length} ${result.changes.length === 1 ? "rename" : "renames"}`);
    if (!dryRun) continue;
    const before = result.source.split("\n");
    const after = result.code.split("\n");
    before.forEach((line, index) => {
      if (line === after[index]) return;
      console.log(`  ${index + 1}  - ${line.trim()}`);
      console.log(`  ${" ".repeat(String(index + 1).length)}  + ${after[index].trim()}`);
    });
  }
  if (reports.length) {
    console.log(`\nNeeds a look (${reports.length}):`);
    for (const report of reports) console.log(`  ${report.file}:${report.line}:${report.column}  ${report.message}\n    ${report.guide}`);
  }
  const notes = [...new Set(changes.map((change) => change.note).filter(Boolean))];
  if (notes.length) {
    console.log("\nGood to know:");
    for (const note of notes) console.log(`  - ${note.replace(/`/g, "")}`);
  }
  if (deviceModeNote) console.log(`\n${deviceModeNote}`);
  const verb = dryRun ? "would rename" : "renamed";
  console.log(
    `\n${changes.length ? `${verb[0].toUpperCase()}${verb.slice(1)} ${changes.length} ${changes.length === 1 ? "name" : "names"} in ${changedFiles.length} ${changedFiles.length === 1 ? "file" : "files"}` : "No deprecated names to rename"}${reports.length ? `; ${reports.length} ${reports.length === 1 ? "place needs" : "places need"} a look` : ""}.${dryRun && changes.length ? " Run without --dry-run to write the changes." : ""}`
  );
}

if (check && changedFiles.length) process.exitCode = 1;
