// Verifies the playground metadata against the component API in both
// directions:
// - every public prop/event is represented (props driven by the demo model or
//   explicitly skipped complex props are excluded);
// - every curated option is a public prop of the section's component, unless
//   it is marked `demo: true` (read by the preview, never passed as a prop),
//   and the choices of a select are values the prop accepts ("" and the
//   option's `unset` choice leave the prop unset);
// - every listed event is emitted by the component or one of its parts
//   (`any-accordion-panel` for `any-accordion`).
// Options that are not props were silently dropped by the playground, so the
// control did nothing (#304).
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

const componentByTag = new Map((docs.components || []).map((component) => [component.tag, component]));
const valuesOf = (prop) =>
  (prop.values || [])
    .filter((value) => value.type === "string" && typeof value.value === "string")
    .map((value) => value.value);

for (const section of SECTIONS) {
  const component = componentByTag.get(section.tag);
  if (!component) {
    problems.push(`${section.id}: no component ${section.tag} in docs.json`);
    continue;
  }
  const props = new Map((component.props || []).map((prop) => [prop.name, prop]));
  for (const option of section.options || []) {
    if (!option.curated || option.demo) continue;
    const prop = props.get(option.key);
    if (!prop) {
      problems.push(`${section.tag}: option ${option.key} is not a public prop (mark it demo: true if the preview reads it)`);
      continue;
    }
    const accepted = valuesOf(prop);
    if (!option.choices || !accepted.length) continue;
    for (const choice of option.choices) {
      if (choice === "" || choice === option.unset || accepted.includes(choice)) continue;
      problems.push(`${section.tag}: ${option.key} choice "${choice}" is not one of ${accepted.join(" | ")}`);
    }
  }
  const emitted = new Set(
    (docs.components || [])
      .filter((other) => other.tag === section.tag || other.tag.startsWith(`${section.tag}-`))
      .flatMap((other) => (other.events || []).map((event) => event.event))
  );
  for (const event of section.events || []) {
    if (!emitted.has(event)) {
      problems.push(`${section.tag}: event ${event} is never emitted`);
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
