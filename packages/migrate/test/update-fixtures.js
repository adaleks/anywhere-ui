// Rewrites the expected output (.after) and reports (.reports.txt) of every fixture from its
// .before file: `npm -w @anywhere-ui/migrate run fixtures`. Review the diff before committing;
// the tests compare the codemod with these files.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { migrateSource } from "../src/index.js";

const fixtures = fileURLToPath(new URL("fixtures", import.meta.url));
for (const name of readdirSync(fixtures).filter((file) => file.includes(".before."))) {
  const { code, reports } = migrateSource(readFileSync(join(fixtures, name), "utf8"), name);
  writeFileSync(join(fixtures, name.replace(".before.", ".after.")), code);
  writeFileSync(
    join(fixtures, name.replace(/\.before\.([a-z]+)$/, ".$1.reports.txt")),
    reports.map((report) => `${report.line}:${report.column} #${report.guide.split("#")[1]} ${report.message}\n`).join("")
  );
  console.log(`${name}: ${reports.length} reports`);
}
