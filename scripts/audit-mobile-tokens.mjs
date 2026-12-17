// Guards the mobile (touch) token layer in packages/core/src/themes/anywhere.mobile.scss:
// - the global stylesheet imports it after every theme (it captures their desktop values);
// - every overridden token is defined by the default theme and read by at least one component;
// - components read the safe-area insets through --anySafeArea* instead of env(), so the
//   showcase device preview can simulate them;
// - components do not add their own matchMedia listeners (they use utils/device-mode.ts).
import { existsSync, readFileSync, readdirSync } from "node:fs";

const core = "packages/core/src";
const problems = [];

const mobile = readFileSync(`${core}/themes/anywhere.mobile.scss`, "utf8");
const block = /\$any-mobile-tokens:\s*\(([\s\S]*?)\n\);/.exec(mobile);
if (!block) {
  console.error("[mobile] $any-mobile-tokens map not found in anywhere.mobile.scss");
  process.exit(1);
}
const tokens = [...block[1].matchAll(/^\s*([a-zA-Z]+):/gm)].map((match) => match[1]);
if (tokens.length === 0) problems.push("anywhere.mobile.scss: $any-mobile-tokens is empty");

const global = readFileSync(`${core}/themes/anywhere.global.scss`, "utf8");
const imports = [...global.matchAll(/@import\s+"([^"]+)"/g)].map((match) => match[1]);
const mobileIndex = imports.findIndex((path) => path.includes("anywhere.mobile"));
const lastTheme = imports.reduce((last, path, index) => (path.includes("anywhere.theme.") ? index : last), -1);
if (mobileIndex === -1) problems.push("anywhere.global.scss does not import anywhere.mobile.scss");
else if (mobileIndex < lastTheme) problems.push("anywhere.global.scss must import anywhere.mobile.scss after the themes");

const defaultTheme = readFileSync(`${core}/themes/anywhere.theme.default.scss`, "utf8");
const componentDirs = readdirSync(`${core}/components`, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const styles = componentDirs
  .map((name) => [name, `${core}/components/${name}/${name}.scss`])
  .filter(([, file]) => existsSync(file))
  .map(([name, file]) => [name, readFileSync(file, "utf8")]);

for (const token of tokens) {
  if (!new RegExp(`--${token}\\s*:`).test(defaultTheme)) {
    problems.push(`--${token} is overridden for mobile but not defined by the default theme`);
  }
  if (!styles.some(([, css]) => css.includes(`var(--${token}`))) {
    problems.push(`--${token} is overridden for mobile but no component reads it`);
  }
}

for (const [name, css] of styles) {
  css.split(/\r?\n/).forEach((line, index) => {
    if (/env\(\s*safe-area-inset/.test(line.split("//")[0])) {
      problems.push(`${name}.scss:${index + 1}: use var(--anySafeArea*) or the any-safe-area-padding mixin instead of env()`);
    }
  });
}

for (const name of componentDirs) {
  const file = `${core}/components/${name}/${name}.tsx`;
  if (!existsSync(file)) continue;
  if (readFileSync(file, "utf8").includes("matchMedia(")) {
    problems.push(`${name}.tsx: use DeviceModeController from utils/device-mode.ts instead of matchMedia`);
  }
}

if (problems.length) {
  console.error(`[mobile] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[mobile] OK: ${tokens.length} mobile tokens, all defined by the theme and read by components`);
