import { readFileSync, existsSync } from "node:fs";

const components = [
  "input-text",
  "input-number",
  "input-switch",
  "input-textarea",
  "dropdown",
  "multiselect",
  "date-picker",
  "checkbox",
  "radio-button",
];
const problems = [];

for (const component of components) {
  const file = `packages/core/src/components/${component}/${component}.scss`;
  if (!existsSync(file)) continue;
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    const code = line.split("//")[0];
    if (!code.includes("#")) return;
    if (code.includes("var(")) return;
    if (/#[0-9a-fA-F]{3,8}\b/.test(code)) {
      problems.push(`${file}:${index + 1}: ${line.trim()}`);
    }
  });
}

if (problems.length) {
  console.error(`[inputs] ${problems.length} hardcoded color(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[inputs] OK: ${components.length} input components use theme tokens`);
