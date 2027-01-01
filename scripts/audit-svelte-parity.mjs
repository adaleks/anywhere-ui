import { existsSync, readFileSync, readdirSync } from "node:fs";
import { COMPONENTS } from "../packages/core/src/app/data/components-meta.js";

const componentsDir = "packages/svelte/src/lib/components";
const indexFile = "packages/svelte/src/lib/index.ts";
const wrapperFiles = readdirSync(componentsDir).map((name) => name.toLowerCase());
const index = readFileSync(indexFile, "utf8");
const problems = [];

const required = [
  ...COMPONENTS.map((component) => component.name),
  "AccordionPanel",
  "SplitterPanel",
];

for (const name of required) {
  const file = `any${name.toLowerCase()}.svelte`;
  if (!wrapperFiles.includes(file)) {
    problems.push(`${name}: missing Svelte wrapper ${file}`);
  }
  const exportName = `Any${name}`;
  const exported = new RegExp(`\\b${exportName}\\b`, "i").test(index);
  if (!exported) {
    problems.push(`${name}: not exported from @anywhere-ui/svelte (${exportName})`);
  }
}

const readme = readFileSync("packages/svelte/README.md", "utf8");
for (const term of ["AnyDatePicker", "AnyDataTable", "AnyTree", "AnyAccordion", "AnySkeleton"]) {
  if (!readme.includes(term)) problems.push(`README does not document ${term}`);
}

if (problems.length) {
  console.error(`[svelte-parity] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[svelte-parity] OK: ${required.length} components have Svelte wrappers`);
