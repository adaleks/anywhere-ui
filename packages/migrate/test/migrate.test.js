// The @anywhere-ui/migrate codemod (#410). Run with `npm -w @anywhere-ui/migrate test` (also
// part of the root `npm test`).

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { RENAMES, isSupportedFile, migrateSource } from "../src/index.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const fixtures = join(here, "fixtures");
const bin = join(here, "../bin/anywhere-ui-migrate.js");
const read = (name) => readFileSync(join(fixtures, name), "utf8");
const befores = readdirSync(fixtures).filter((name) => name.includes(".before."));
const reportsFile = (name) => name.replace(/\.before\.([a-z]+)$/, ".$1.reports.txt");
const reportLines = (reports) =>
  reports.map((report) => `${report.line}:${report.column} #${report.guide.split("#")[1]} ${report.message}`).join("\n");

describe("fixtures (vanilla, React, Vue, Angular, Svelte, CSS)", () => {
  for (const name of befores) {
    it(`${name}: rewrites to the .after file and reports the rest`, () => {
      const result = migrateSource(read(name), name);
      assert.equal(result.code, read(name.replace(".before.", ".after.")));
      assert.equal(reportLines(result.reports), read(reportsFile(name)).trimEnd());
    });

    it(`${name}: a second run changes nothing`, () => {
      const after = read(name.replace(".before.", ".after."));
      const result = migrateSource(after, name);
      assert.equal(result.code, after);
      assert.deepEqual(result.changes, []);
    });
  }

  it("cover every rename: rewritten or, where too generic, reported", () => {
    const seen = new Set();
    for (const name of befores) {
      const { changes, reports } = migrateSource(read(name), name);
      for (const entry of [...changes, ...reports.filter((report) => report.name)]) {
        for (const component of entry.components) seen.add(`${entry.kind} ${component} ${entry.name}`);
      }
    }
    const key = (rename) => `${rename.kind} ${rename.component} ${rename.from}`;
    assert.deepEqual(RENAMES.map(key).filter((rename) => !seen.has(rename)), []);
  });
});

describe("migrateSource", () => {
  it("leaves files that do not use AnywhereUI alone", () => {
    const source = `el.addEventListener("rowClick", f); state.isOpened = true; btn.getButtonRef();`;
    assert.equal(migrateSource(source, "a.js").code, source);
    const css = "@media (any-hover: hover) { a:hover { color: red; } }";
    assert.equal(migrateSource(css, "a.css").code, css);
  });

  it("renames on an element only what belongs to its component", () => {
    const source = `<any-data-table is-opened (rowClick)="a()"></any-data-table><any-dropdown is-opened></any-dropdown>`;
    assert.equal(
      migrateSource(source, "a.html").code,
      `<any-data-table is-opened (aOnRowClick)="a()"></any-data-table><any-dropdown visible></any-dropdown>`
    );
  });

  it("reads past `>` in JSX expressions and quoted values", () => {
    const source = `<AnyDataTable filter={(row) => row.total > 10} title="a > b" onRowClick={open} />`;
    assert.equal(
      migrateSource(source, "a.tsx").code,
      `<AnyDataTable filter={(row) => row.total > 10} title="a > b" onAOnRowClick={open} />`
    );
  });

  it("keeps generic names in script code and the app's own fields", () => {
    const source = `import "@anywhere-ui/core";\n<any-popover id="p"></any-popover>\nstate.isOpened = true;\ntoast.show({});\np.show();`;
    const result = migrateSource(source, "a.js");
    assert.equal(result.code, source);
    assert.deepEqual(
      result.reports.map((report) => `${report.line} ${report.name}`),
      ["5 show"] // isOpened belongs to Dropdown/MultiSelect, which this file does not use
    );
  });

  it("reads selectors, not comments, in a stylesheet", () => {
    const css = [
      "/* any-input-text input used to work */",
      "// a width on any-input-number reaches",
      "// the input through the wrappers",
      "a[href^='http://x'] { color: red }",
      "any-input-text input { color: red }",
    ].join("\n");
    const { reports } = migrateSource(css, "app.scss");
    assert.deepEqual(reports.map((report) => report.line), [5]);
  });

  it("uses the host to pick the new part name and keeps line endings", () => {
    const source = "any-button::part(any-ink) {}\r\n.x::part(any-badge) {}\r\n";
    assert.equal(migrateSource(source, "a.css").code, "any-button::part(ink) {}\r\n.x::part(badge) {}\r\n");
  });

  it("reads only source files", () => {
    assert.ok(isSupportedFile("src/app.component.ts"));
    assert.ok(isSupportedFile("App.svelte"));
    assert.ok(!isSupportedFile("src/types.d.ts"));
    assert.ok(!isSupportedFile("vendor/lib.min.js"));
    assert.ok(!isSupportedFile("README.md"));
  });
});

describe("the CLI", () => {
  const project = () => {
    const dir = mkdtempSync(join(tmpdir(), "anywhere-ui-migrate-"));
    cpSync(join(fixtures, "vanilla.before.html"), join(dir, "src/index.html"), { recursive: true });
    cpSync(join(fixtures, "styles.before.css"), join(dir, "src/styles.css"));
    // dependencies are never touched
    cpSync(join(fixtures, "styles.before.css"), join(dir, "node_modules/lib/styles.css"), { recursive: true });
    return dir;
  };
  const run = (dir, ...args) => spawnSync(process.execPath, [bin, ...args], { cwd: dir, encoding: "utf8" });

  it("--dry-run shows the changes without writing, --check fails on them", () => {
    const dir = project();
    try {
      const dry = run(dir, "--dry-run");
      assert.equal(dry.status, 0, dry.stderr);
      assert.match(dry.stdout, /src\/index\.html: 13 renames/);
      assert.match(dry.stdout, /- any-badge::part\(any-badge\)/);
      assert.match(dry.stdout, /Would rename 29 names in 2 files; 13 places need a look/);
      assert.match(dry.stdout, /deviceMode "auto"/);
      assert.equal(readFileSync(join(dir, "src/styles.css"), "utf8"), read("styles.before.css"));
      assert.equal(run(dir, "--check").status, 1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("writes the changes, leaves node_modules alone and is done after one run", () => {
    const dir = project();
    try {
      const write = run(dir);
      assert.equal(write.status, 0, write.stderr);
      assert.equal(readFileSync(join(dir, "src/index.html"), "utf8"), read("vanilla.after.html"));
      assert.equal(readFileSync(join(dir, "src/styles.css"), "utf8"), read("styles.after.css"));
      assert.equal(readFileSync(join(dir, "node_modules/lib/styles.css"), "utf8"), read("styles.before.css"));
      assert.equal(run(dir, "--check").status, 0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("--json lists the changes and reports; a device mode setting drops the note", () => {
    const dir = project();
    try {
      writeFileSync(join(dir, "src/main.js"), `import { setupConfig } from "@anywhere-ui/core";\nsetupConfig({ deviceMode: "desktop" });\n`);
      const output = JSON.parse(run(dir, "--json", "--dry-run").stdout);
      assert.equal(output.written, false);
      assert.equal(output.changes.length, 29);
      assert.ok(output.reports.every((report) => report.guide.startsWith("https://")));
      assert.ok(output.notes.some((note) => note.includes("boxChecked")));
      assert.equal(output.deviceMode, "");
      assert.equal(run(dir, "--nope").status, 2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
