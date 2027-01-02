import { PASS_THROUGH_SECTIONS } from "../packages/core/src/app/data/pass-through-sections.js";
import { PT_DEMOS } from "../packages/core/src/app/data/pt-demos.js";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { activeRename, findRename } from "./deprecated-api.mjs";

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

// Every CSS part a component documents (@part, shown in its readme and API table) must be
// rendered: a part attribute names it, directly or through a `const …Part = …` expression.
const COMPONENTS = "packages/core/src/components";
/** The source of every balanced `{…}` that follows `part=`. */
const partExpressions = (source) => {
  const expressions = [];
  for (const match of source.matchAll(/\bpart=\{/g)) {
    let depth = 1;
    let index = match.index + match[0].length;
    const start = index;
    while (index < source.length && depth) {
      if (source[index] === "{") depth++;
      else if (source[index] === "}") depth--;
      index++;
    }
    expressions.push(source.slice(start, index - 1));
  }
  return expressions;
};
let checkedParts = 0;
for (const name of readdirSync(COMPONENTS)) {
  if (name === "app-showcase") continue;
  const file = `${COMPONENTS}/${name}/${name}.tsx`;
  if (!existsSync(file)) continue;
  const source = readFileSync(file, "utf8");
  const documented = [...source.matchAll(/@part\s+([\w-]+)/g)].map((match) => match[1]);
  if (!documented.length) continue;
  // The @part tags count only in the class JSDoc right above @Component: anything
  // between them (a helper function) takes the comment, and the generated readme,
  // docs.json and API tables lose the overview and the parts.
  const classDoc = source.match(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*@Component\(/)?.[1] ?? "";
  const classParts = new Set([...classDoc.matchAll(/@part\s+([\w-]+)/g)].map((match) => match[1]));
  for (const part of documented) {
    if (!classParts.has(part)) {
      problems.push(`${name}.tsx: @part ${part} is not in the class JSDoc directly above @Component`);
    }
  }
  const rendering = [
    ...partExpressions(source),
    ...[...source.matchAll(/part="([^"]*)"/g)].map((match) => `"${match[1]}"`),
    ...[...source.matchAll(/const \w*Part\w*\s*=([^;]*);/g)].map((match) => match[1]),
    // exportparts built from a constant: "root: todayButton"
    ...[...source.matchAll(/"\w+: (\w+)"/g)].map((match) => `"${match[1]}"`),
    // a part re-exported from a nested component: exportparts="root: chip"
    ...[...source.matchAll(/exportparts="([^"]*)"/g)].flatMap((match) =>
      match[1].split(",").map((entry) => `"${entry.split(":").pop().trim()}"`)
    ),
    // the label and the slots inside the box come from utils/form-field.tsx (#431)
    ...[...source.matchAll(/renderFieldSlot\(("\w+")/g)].map((match) => match[1]),
    ...[...source.matchAll(/\bpart: ("\w+")/g)].map((match) => match[1]),
    /render(Static|Float)Label\(/.test(source) ? '"label"' : "",
  ].join("\n");
  const rendered = new Set([...rendering.matchAll(/"([\w-]+)"/g)].map((match) => match[1]));
  for (const part of documented) {
    checkedParts++;
    if (!rendered.has(part)) {
      problems.push(`${name}.tsx: documents @part ${part}, but no part attribute renders it`);
    }
  }
  // Parts are named after the PT sections (#382); 1.0.0 removed the old any-* aliases
  // (#386), so no part is an any-* name any more, except one a deprecation set of
  // src/app/data/deprecated-api.js keeps until its major (#419).
  for (const part of new Set([...rendered, ...documented])) {
    if (!part.startsWith("any-") || activeRename("parts", name, part)) continue;
    const found = findRename("parts", name, part);
    problems.push(
      found
        ? `${name}.tsx: renders or documents the part ${part}, removed in ${found.set.removedIn} (#${found.set.removalIssue}): use ${found.to}`
        : `${name}.tsx: renders or documents the part ${part}: name parts after the Pass Through sections`
    );
  }
}

if (problems.length) {
  console.error(`[pt] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[pt] OK: ${tags.length} components with PT sections and demos, ${checkedParts} documented CSS parts rendered`);
