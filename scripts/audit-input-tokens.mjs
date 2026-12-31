import { readFileSync, existsSync, readdirSync } from "node:fs";

const components = [
  "input-text",
  "input-number",
  "input-switch",
  "input-textarea",
  "password",
  "input-mask",
  "input-otp",
  "rating",
  "dropdown",
  "multiselect",
  "date-picker",
  "checkbox",
  "radio-button",
  "toggle-button",
  "select-button",
  "slider",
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

const allComponents = readdirSync("packages/core/src/components", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
for (const component of allComponents) {
  const tsx = `packages/core/src/components/${component}/${component}.tsx`;
  const scss = `packages/core/src/components/${component}/${component}.scss`;
  if (!existsSync(tsx) || !existsSync(scss)) continue;
  const markup = readFileSync(tsx, "utf8");
  const styles = readFileSync(scss, "utf8");
  if (!markup.includes("any-inputtext")) continue;
  const importsTheme = styles.includes("themes/anywhere.globals.scss");
  const definesInputSkin = styles.includes("--inputBorder") && styles.includes("--inputBgColor");
  if (!importsTheme && !definesInputSkin) {
    problems.push(`${component}: input markup needs theme globals or an explicit input skin`);
  }
}
if (problems.length) {
  console.error(`[inputs] ${problems.length} hardcoded color(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[inputs] OK: ${components.length} input components use theme tokens`);
