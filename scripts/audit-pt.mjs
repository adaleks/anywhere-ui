import { PASS_THROUGH_SECTIONS } from "../packages/core/src/app/data/pass-through-sections.js";
import { PT_DEMOS } from "../packages/core/src/app/data/pt-demos.js";
import { readFileSync } from "node:fs";

const OVERLAY_TAGS = new Set([
  "any-dialog",
  "any-drawer",
  "any-toast",
  "any-popover",
  "any-tooltip",
  "any-confirm-dialog",
]);
const problems = [];
const tags = Object.keys(PASS_THROUGH_SECTIONS);
const ptDemoSource = readFileSync("packages/core/src/components/app-showcase/doc/app-pt-demo/app-pt-demo.tsx", "utf8");

for (const tag of tags) {
  const sections = PASS_THROUGH_SECTIONS[tag] || [];
  if (!sections.length) {
    problems.push(`${tag}: has no Pass Through sections`);
    continue;
  }
  for (const section of sections) {
    if (!section.name || !section.description) {
      problems.push(`${tag}: section is missing a name or description`);
    }
  }
  if (!PT_DEMOS[tag]) {
    problems.push(`${tag}: has no PT_DEMOS preview`);
  }
  if (OVERLAY_TAGS.has(tag) && !ptDemoSource.includes(`"${tag}"`)) {
    problems.push(`${tag}: overlay preview is not included in app-pt-demo mock rendering`);
  }
}

if (problems.length) {
  console.error(`[pt] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[pt] OK: ${tags.length} components with PT sections and demos`);
