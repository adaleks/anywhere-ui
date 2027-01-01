// Guards the mobile mode.
//
// Every public component declares its mobile status in app/data/mobile-support.js; a
// "supported" component must resolve deviceMode with DeviceModeController, keep an unstyled
// reset, ship test/<name>.mobile.e2e.ts (covering unstyled), a "mobile" showcase section, a
// deviceMode examples option, and list its mobile-only PT sections (mobile: true).
//
// The mobile (touch) token layer in packages/core/src/themes/anywhere.mobile.scss:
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
// a size token may also be an older name derived from a seed (--fontSize reads --any-font-size, #459)
const seedTokens = readFileSync(`${core}/themes/anywhere.tokens.scss`, "utf8");
const componentDirs = readdirSync(`${core}/components`, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const styles = componentDirs
  .map((name) => [name, `${core}/components/${name}/${name}.scss`])
  .filter(([, file]) => existsSync(file))
  .map(([name, file]) => [name, readFileSync(file, "utf8")]);

for (const token of tokens) {
  if (![defaultTheme, seedTokens].some((css) => new RegExp(`--${token}\\s*:`).test(css))) {
    problems.push(`--${token} is overridden for mobile but not defined by the default theme or the seed tokens`);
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

// --- Mobile support registry (packages/core/src/app/data/mobile-support.js) ---
const { MOBILE_SUPPORT } = await import("../packages/core/src/app/data/mobile-support.js");
const { PASS_THROUGH_SECTIONS } = await import("../packages/core/src/app/data/pass-through-sections.js");
const { SECTIONS } = await import("../packages/examples/shared/sections.js");

const publicTags = Object.keys(PASS_THROUGH_SECTIONS);
const registry = new Map();
for (const entry of MOBILE_SUPPORT) {
  if (registry.has(entry.tag)) problems.push(`mobile-support: ${entry.tag} is listed twice`);
  registry.set(entry.tag, entry);
  if (!publicTags.includes(entry.tag)) problems.push(`mobile-support: ${entry.tag} is not a public component`);
  if (!["planned", "supported"].includes(entry.status)) {
    problems.push(`mobile-support: ${entry.tag} has an unknown status "${entry.status}"`);
  }
  if (!/^\d+\.\d+\.\d+$/.test(entry.milestone ?? "")) {
    problems.push(`mobile-support: ${entry.tag} needs the milestone (X.Y.Z) of its mobile mode`);
  }
  if (!Array.isArray(entry.sections)) problems.push(`mobile-support: ${entry.tag} needs a sections array`);
}
for (const tag of publicTags) {
  if (!registry.has(tag)) {
    problems.push(`mobile-support: ${tag} is missing; every component declares its mobile status`);
  }
}

const viewSources = readdirSync(`${core}/app/views`, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => `${core}/app/views/${entry.name}/${entry.name}.js`)
  .filter((file) => existsSync(file))
  .map((file) => readFileSync(file, "utf8"));

let supported = 0;
for (const [tag, entry] of registry) {
  const mobileSections = (PASS_THROUGH_SECTIONS[tag] ?? [])
    .filter((section) => section.mobile)
    .map((section) => section.name);
  const listed = entry.sections ?? [];
  for (const name of mobileSections) {
    if (!listed.includes(name)) problems.push(`${tag}: PT section ${name} is mobile but not listed in mobile-support`);
  }
  for (const name of listed) {
    if (!mobileSections.includes(name)) {
      problems.push(`${tag}: mobile-support lists ${name}, but pass-through-sections.js has no mobile section with that name`);
    }
  }
  if (entry.status !== "supported") {
    if (mobileSections.length) problems.push(`${tag}: has mobile PT sections but its mobile mode is only planned`);
    continue;
  }

  supported += 1;
  const name = tag.replace(/^any-/, "");
  const folder = `${core}/components/${name}`;
  const source = existsSync(`${folder}/${name}.tsx`) ? readFileSync(`${folder}/${name}.tsx`, "utf8") : "";
  if (!/@Prop\([^)]*\)\s*deviceMode/.test(source)) problems.push(`${tag}: supported, but has no deviceMode prop`);
  if (!source.includes("DeviceModeController")) problems.push(`${tag}: supported, but does not use DeviceModeController`);
  const scss = existsSync(`${folder}/${name}.scss`) ? readFileSync(`${folder}/${name}.scss`, "utf8") : "";
  // A component that renders only a <slot /> into its host (any-radio-group) has no
  // markup of its own, so there is nothing to reset; its children have their own reset.
  const slotOnly = /<Host\b[^]*?>\s*<slot\s*\/>\s*<\/Host>/.test(source);
  const ownsMarkup = /^\s*(shadow|scoped):\s*true/m.test(source) && !slotOnly;
  if (ownsMarkup && !scss.includes("any-unstyled")) problems.push(`${tag}: supported, but its SCSS has no unstyled reset`);
  const mobileTest = `${folder}/test/${name}.mobile.e2e.ts`;
  if (!existsSync(mobileTest)) {
    problems.push(`${tag}: supported, but test/${name}.mobile.e2e.ts is missing`);
  } else if (!readFileSync(mobileTest, "utf8").includes("unstyled")) {
    problems.push(`${tag}: test/${name}.mobile.e2e.ts must cover the unstyled mobile presentation`);
  }
  const example = SECTIONS.find((section) => section.tag === tag);
  if (example && !example.options?.some((option) => option.key === "deviceMode")) {
    problems.push(`${tag}: supported, but the examples section has no deviceMode option`);
  }
  const view = viewSources.find((text) => new RegExp(`apiDocs\\s*=\\s*\\[[^\\]]*"${tag}"`).test(text));
  if (!view || !/id:\s*"mobile"/.test(view)) {
    problems.push(`${tag}: supported, but its showcase page has no "mobile" section`);
  }
}

if (problems.length) {
  console.error(`[mobile] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(
  `[mobile] OK: ${tokens.length} mobile tokens; ${registry.size} components declared, ${supported} with a mobile mode`
);
