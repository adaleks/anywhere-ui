import { PASS_THROUGH_SECTIONS } from "../packages/core/src/app/data/pass-through-sections.js";
import { PT_DEMOS } from "../packages/core/src/app/data/pt-demos.js";
import { readFileSync } from "node:fs";

const problems = [];
const tags = Object.keys(PASS_THROUGH_SECTIONS);
const ptDemoSource = readFileSync("packages/core/src/components/app-showcase/doc/app-pt-demo/app-pt-demo.tsx", "utf8");
// Every PT preview is an inline .pt-mock anatomy, so all parts are visible at once.
const mockListSource = ptDemoSource.match(/if \((\[[^\]]+\])\.includes\(this\.tag\)\)/)?.[1];
const MOCK_TAGS = new Set(mockListSource ? JSON.parse(mockListSource) : []);
if (!MOCK_TAGS.size) problems.push("app-pt-demo: the list of mocked tags was not found");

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
  // any-dialog is the default (last) branch of mockMarkup(), so it has no tag === check.
  if (!MOCK_TAGS.has(tag)) {
    problems.push(`${tag}: PT preview must render an inline .pt-mock in app-pt-demo (add the tag to the mock list)`);
  } else if (!ptDemoSource.includes(`tag === "${tag}"`) && tag !== "any-dialog") {
    problems.push(`${tag}: app-pt-demo mockMarkup() has no branch for this tag`);
  }
  for (const section of sections) {
    if (MOCK_TAGS.has(tag) && section.name && !ptDemoSource.includes(`data-pt-section="${section.name}"`)) {
      problems.push(`${tag}: no mock part is marked data-pt-section="${section.name}"`);
    }
  }
  // Mobile-only parts (mobile: true) are shown by the mobile view of the mock, so the
  // preview needs its Desktop/Mobile switch (test:pt checks them in that view).
  if (sections.some((section) => section.mobile) && !ptDemoSource.includes("data-pt-device")) {
    problems.push(`${tag}: has mobile PT sections, but app-pt-demo has no Desktop/Mobile switch (data-pt-device)`);
  }
}

if (problems.length) {
  console.error(`[pt] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[pt] OK: ${tags.length} components with PT sections and demos`);
