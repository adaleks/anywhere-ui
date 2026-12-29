// `ng update @anywhere-ui/angular` (#410): the migration the Angular package lists in its
// "ng-update" field runs this codemod over the workspace through the schematic tree.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { HostTree } = require("@angular-devkit/schematics");
const { SchematicTestRunner } = require("@angular-devkit/schematics/testing");

const here = fileURLToPath(new URL(".", import.meta.url));
const library = join(here, "../../angular/projects/anywhere-ui");
const collection = join(library, "schematics/migration.json");
const fixture = (name) => readFileSync(join(here, "fixtures", name), "utf8");

describe("ng update @anywhere-ui/angular", () => {
  it("is listed in the package's ng-update migrations for 0.13.0 and 1.0.0", () => {
    const pkg = JSON.parse(readFileSync(join(library, "package.json"), "utf8"));
    assert.equal(pkg["ng-update"].migrations, "./schematics/migration.json");
    assert.ok(pkg.dependencies["@anywhere-ui/migrate"]);
    const { schematics } = JSON.parse(readFileSync(collection, "utf8"));
    // 1.0.0 removes the names 0.13.0 deprecated: an app on 0.13 gets the same rewrite
    assert.deepEqual(Object.values(schematics).map((schematic) => schematic.version), ["0.13.0", "1.0.0"]);
    assert.equal(new Set(Object.values(schematics).map((schematic) => schematic.factory)).size, 1);
  });

  it("rewrites the workspace's templates and code, not node_modules", async () => {
    const tree = new HostTree();
    tree.create("/src/app/orders.component.html", fixture("angular.before.html"));
    tree.create("/src/app/profile.component.ts", fixture("angular.before.ts"));
    tree.create("/src/styles.css", fixture("styles.before.css"));
    tree.create("/node_modules/lib/styles.css", fixture("styles.before.css"));
    tree.create("/README.md", "<any-data-table (rowClick)=\"x()\"></any-data-table>");

    const runner = new SchematicTestRunner("@anywhere-ui/angular", collection);
    const logs = [];
    runner.logger.subscribe((entry) => logs.push(`${entry.level} ${entry.message}`));
    const result = await runner.runSchematic("migration-0.13.0", {}, tree);

    assert.equal(result.readContent("/src/app/orders.component.html"), fixture("angular.after.html"));
    assert.equal(result.readContent("/src/app/profile.component.ts"), fixture("angular.after.ts"));
    assert.equal(result.readContent("/src/styles.css"), fixture("styles.after.css"));
    assert.equal(result.readContent("/node_modules/lib/styles.css"), fixture("styles.before.css"));
    assert.equal(result.readContent("/README.md"), "<any-data-table (rowClick)=\"x()\"></any-data-table>");
    assert.ok(logs.some((line) => line.startsWith("warn src/styles.css:22:1")), logs.join("\n"));
    assert.ok(logs.includes("info AnywhereUI: renamed 24 deprecated names in 3 files."), logs.join("\n"));
    assert.ok(logs.some((line) => line.includes('deviceMode "auto"')));

    // an update from 0.12 to 1.0 runs both migrations: the second finds nothing left
    const again = await runner.runSchematic("migration-1.0.0", {}, result);
    assert.equal(again.readContent("/src/app/orders.component.html"), fixture("angular.after.html"));
    assert.ok(logs.some((line) => line.includes("AnywhereUI: no deprecated names to rename")), logs.join("\n"));
  });
});
