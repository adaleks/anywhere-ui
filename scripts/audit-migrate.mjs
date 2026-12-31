// Guardrail for the @anywhere-ui/migrate codemod (#410):
// - its rules (packages/migrate/src/rules.js) follow the sets of deprecated-api.js (#419);
// - every rename has a fixture case that the codemod rewrites or, for a name too generic to
//   rewrite in script code, reports;
// - every fixture has its expected output and reports;
// - `ng update @anywhere-ui/angular` is wired: the "ng-update" field, the migration and its
//   factory, the build copies the schematics and the dependency follows the codemod's version.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const json = (path) => JSON.parse(read(path));
const problems = [];

const rules = spawnSync(process.execPath, ["scripts/build-migrate-rules.mjs", "--check"], { cwd: root, encoding: "utf8" });
if (rules.status !== 0) problems.push((rules.stderr || rules.stdout).trim());

const { RENAMES, migrateSource } = await import("../packages/migrate/src/index.js");
const { DEPRECATION_SETS, isRemoved } = await import("./deprecated-api.mjs");
// the majors that removed the names of a set
const REMOVALS = DEPRECATION_SETS.filter(isRemoved).map((set) => set.removedIn);
const fixtures = "packages/migrate/test/fixtures";
const befores = readdirSync(join(root, fixtures)).filter((name) => name.includes(".before."));
const seen = new Set();
for (const name of befores) {
  for (const expected of [name.replace(".before.", ".after."), name.replace(/\.before\.([a-z]+)$/, ".$1.reports.txt")]) {
    if (!existsSync(join(root, fixtures, expected))) problems.push(`${fixtures}: ${name} needs ${expected}`);
  }
  const { changes, reports } = migrateSource(read(`${fixtures}/${name}`), name);
  for (const entry of [...changes, ...reports.filter((report) => report.name)]) {
    for (const component of entry.components) seen.add(`${entry.kind} ${component} ${entry.name}`);
  }
}
for (const rename of RENAMES) {
  const key = `${rename.kind} ${rename.component} ${rename.from}`;
  if (!seen.has(key)) {
    problems.push(`${fixtures}: no fixture uses the ${rename.version} rename ${key} → ${rename.to} (add it to a .before file, run npm -w @anywhere-ui/migrate run fixtures and review the diff)`);
  }
}

// the published package: the command, the codemod, its rules and the README, no tests
// npm's own CLI through node (npm_execpath is set by npm run), so no shell is needed on Windows
const packArgs = ["pack", "--dry-run", "--json", "--ignore-scripts"];
const npmCli = process.env.npm_execpath;
const pack = spawnSync(npmCli ? process.execPath : "npm", npmCli ? [npmCli, ...packArgs] : packArgs, {
  cwd: join(root, "packages/migrate"),
  encoding: "utf8",
});
if (pack.status !== 0) {
  problems.push(`packages/migrate: npm pack --dry-run failed: ${pack.stderr.trim()}`);
} else {
  const files = JSON.parse(pack.stdout)[0].files.map((file) => file.path);
  for (const file of ["bin/anywhere-ui-migrate.js", "src/index.js", "src/rules.js", "README.md", "LICENSE"]) {
    if (!files.includes(file)) problems.push(`packages/migrate: the package lacks ${file}`);
  }
  if (files.some((file) => file.startsWith("test/"))) problems.push("packages/migrate: the package must not ship test/");
}
const bin = json("packages/migrate/package.json").bin?.["anywhere-ui-migrate"];
if (bin !== "bin/anywhere-ui-migrate.js") problems.push("packages/migrate/package.json: bin anywhere-ui-migrate must be bin/anywhere-ui-migrate.js");

// ng update @anywhere-ui/angular
const migrateVersion = json("packages/migrate/package.json").version;
const coreVersion = json("packages/core/package.json").version;
if (migrateVersion !== coreVersion) problems.push(`packages/migrate: version ${migrateVersion} differs from @anywhere-ui/core ${coreVersion}`);
const library = "packages/angular/projects/anywhere-ui";
const pkg = json(`${library}/package.json`);
if (pkg.dependencies?.["@anywhere-ui/migrate"] !== `^${migrateVersion}`) {
  problems.push(`${library}/package.json: dependencies["@anywhere-ui/migrate"] must be ^${migrateVersion}`);
}
const migrations = pkg["ng-update"]?.migrations;
if (!migrations || !existsSync(join(root, library, migrations))) {
  problems.push(`${library}/package.json: "ng-update".migrations must name the migration collection`);
} else {
  const require = createRequire(join(root, library, migrations));
  for (const [id, schematic] of Object.entries(json(join(library, migrations)).schematics)) {
    const [file, name] = schematic.factory.split("#");
    if (typeof require(file)[name] !== "function") problems.push(`${migrations} ${id}: ${schematic.factory} exports no factory`);
    if (!RENAMES.some((rename) => rename.version === schematic.version) && !REMOVALS.includes(schematic.version)) {
      problems.push(`${migrations} ${id}: no codemod rules for version ${schematic.version}`);
    }
  }
  // a release with rules (a set's minor) needs a migration, so `ng update` crosses it, and so
  // does the major that removed a set's names (an app on the minor that deprecated them
  // updates past it)
  const versions = new Set(Object.values(json(join(library, migrations)).schematics).map((schematic) => schematic.version));
  for (const version of new Set([...RENAMES.map((rename) => rename.version), ...REMOVALS])) {
    if (!versions.has(version)) problems.push(`${migrations}: add a migration for ${version}, which has codemod rules or removes renamed names`);
  }
}
const build = json("packages/angular/angular.json").projects["anywhere-ui"].architect.build.options;
if (!build.assets?.some((asset) => asset.input === `projects/anywhere-ui/schematics` && asset.output === "schematics")) {
  problems.push("packages/angular/angular.json: the build must copy projects/anywhere-ui/schematics to schematics");
}
if (!build.allowedNonPeerDependencies?.includes("@anywhere-ui/migrate")) {
  problems.push('packages/angular/angular.json: allowedNonPeerDependencies needs "@anywhere-ui/migrate"');
}
const dist = "packages/angular/dist/anywhere-ui";
if (existsSync(join(root, dist, "package.json"))) {
  if (!json(`${dist}/package.json`)["ng-update"] || !existsSync(join(root, dist, migrations ?? ""))) {
    problems.push(`${dist}: the built package lacks "ng-update" or its schematics (rebuild @anywhere-ui/angular)`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `[migrate] OK: ${RENAMES.length} renames covered by ${befores.length} fixtures, ng update wired${existsSync(join(root, dist)) ? " and built" : ""}`
);
