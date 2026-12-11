// Verifies that every public prop/event is represented in the playground
// metadata. Props driven by the demo model or explicitly skipped complex
// props are excluded here.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const docs = JSON.parse(
  readFileSync("packages/core/src/doc/docs.json", "utf8")
);
const { SECTIONS } = await import(
  pathToFileURL("packages/examples/shared/sections.js").href
);

const IGNORED_PROPS = new Set([
  "externalStyles",
  "options",
  "items",
  "inputId",
  "name",
]);
const sectionByTag = new Map(SECTIONS.map((section) => [section.tag, section]));
const problems = [];

for (const component of docs.components || []) {
  const section = sectionByTag.get(component.tag);
  if (!section) {
    continue;
  }
  const modelKey =
    section.model === "value"
      ? "value"
      : section.model === "checked"
        ? "checked"
        : null;
  const optionKeys = new Set((section.options || []).map((option) => option.key));
  const eventNames = new Set(section.events || []);

  for (const prop of component.props || []) {
    if (
      prop.name === modelKey ||
      IGNORED_PROPS.has(prop.name) ||
      optionKeys.has(prop.name)
    ) {
      continue;
    }
    problems.push(`${component.tag}: missing prop ${prop.name}`);
  }

  for (const event of component.events || []) {
    if (!eventNames.has(event.event)) {
      problems.push(`${component.tag}: missing event ${event.event}`);
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(
  `[examples] API coverage OK for ${SECTIONS.length} playground sections`
);
