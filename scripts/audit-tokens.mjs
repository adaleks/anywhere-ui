// Seed token audit (#388): the public seed tokens are the contract between the
// themes, the CSS framework integrations and the components.
//
//   npm run audit:tokens
//
// Rules:
//   documented   every `--any-*` seed the themes declare is listed on the Theming
//                page (`src/app/data/seed-tokens.js`) and every listed seed is declared;
//   aliases      a theme never sets a legacy name that `anywhere.tokens.scss` derives
//                from a seed (`--primaryColor`, `--surface-border`, ...): the theme
//                sets the seed, otherwise overriding the seed would not reach it;
//   colors       component styles read colors through tokens: a color literal is
//                only allowed as a `var()` fallback, as neutral black/white (shadows,
//                scrims, mixing), or `transparent` / `currentColor`;
//   radius       a corner radius is the theme's (`var(--borderRadius)` and friends) or
//                one of the shapes listed in SHAPES (pills, circles, sheets);
//   declared     a `var(--name, fallback)` in a component style reads a property that
//                a theme, the tokens or a component declares: otherwise the fallback
//                always wins and the theme cannot reach it (validation errors read an
//                undeclared `--error-color` until #395). Public hooks a page may set
//                are listed in HOOKS;
//   kit          a theme built with the kit (`@include any-theme-components`, #459) sets
//                every documented seed except the primary steps the tokens derive
//                from 500, so it never inherits a value of the default theme.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const CORE = "packages/core/src";
const THEMES = `${CORE}/themes`;
const TOKENS_FILE = `${THEMES}/anywhere.tokens.scss`;
const THEME_FILES = readdirSync(THEMES).filter((name) => /^anywhere\.theme\..+\.scss$/.test(name));
// the component tokens the kit themes derive from their seeds (#459): declared like a theme's
const KIT_FILE = "anywhere.theme-kit.scss";

/** Radii that are a shape of the part, not the theme's corner. Key: `<component>: <value>`. */
const SHAPES = {
  "autocomplete: 1rem": "the +N chip counter is a pill",
  "badge: 10px": "a badge is a pill (its height is 20px)",
  "checkbox: 1px": "the indeterminate dash has rounded ends",
  "data-table: 999px": "pill (column resizer, row-count chip)",
  "data-table: 2px": "the column divider line is drawn with rounded ends",
  "data-table: 6px": "the drag handle of a reorderable row",
  "date-picker: 999px": "today / range markers are pills",
  "multiselect: 1rem": "the +N chip counter is a pill",
  "overlay: 1rem 1rem 0 0": "the mobile bottom sheet has rounded top corners",
  "overlay: 999px": "the bottom sheet's drag handle is a pill",
  "progress-bar: 999px": "the bar is a pill",
  "skeleton: 0.25rem": "the text placeholder line",
  "tag: 10rem": "a rounded tag is a pill",
};

/** Properties a component reads with a fallback that nothing declares on purpose. */
const HOOKS = {
  "--anyFieldEndWidth": "a page may set the room for the fieldEnd slot inside a field (#431)",
  "--anyFieldLabelDuration": "a page may set how long a floating label moves (#431)",
  "--anyFieldLabelEasing": "a page may set the easing of a floating label (#431)",
  "--anyFieldStartWidth": "a page may set the room for the fieldStart slot inside a field (#431)",
  "--anySheetMaxWidth": "a page may cap the width of the mobile sheet",
  "--inputBorderWidth": "a theme may set the border width the SelectButton overlaps",
  "--red-500": "the Toast/ConfirmDialog error color, to move to a seed token",
};

const failures = [];
const fail = (rule, message) => failures.push(`${rule}: ${message}`);

// keeps the line breaks of a block comment, so the reported line numbers stay right
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, "")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
const declarations = (text) =>
  [...stripComments(text).matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)].map((match) => ({
    name: match[1],
    value: match[2].replace(/\s+/g, " ").trim(),
  }));

// ------------------------------------------------------------------ documented
// a data: URL, because packages/core has no "type": "module" for its src files
const { SEED_TOKENS } = await import(
  `data:text/javascript,${encodeURIComponent(readFileSync(`${CORE}/app/data/seed-tokens.js`, "utf8"))}`
);
const documented = new Set(SEED_TOKENS.map((token) => token.name));
const tokensText = readFileSync(TOKENS_FILE, "utf8");
const declared = new Set();
for (const file of [TOKENS_FILE, ...THEME_FILES.map((name) => `${THEMES}/${name}`)]) {
  for (const { name } of declarations(readFileSync(file, "utf8"))) {
    if (name.startsWith("--any-")) declared.add(name);
  }
}
for (const name of declared) if (!documented.has(name)) fail("documented", `${name} is declared but not listed in seed-tokens.js`);
for (const name of documented) if (!declared.has(name)) fail("documented", `${name} is listed in seed-tokens.js but no theme declares it`);

// -------------------------------------------------------------------- aliases
const aliases = new Set(
  declarations(tokensText)
    .filter(({ name, value }) => !name.startsWith("--any-") && /var\(--any-/.test(value))
    .map(({ name }) => name)
);
for (const file of [...THEME_FILES, KIT_FILE]) {
  for (const { name } of declarations(readFileSync(`${THEMES}/${file}`, "utf8"))) {
    if (aliases.has(name)) fail("aliases", `${file} sets ${name}; set the seed it is derived from instead`);
  }
}

// ------------------------------------------------------------------------ kit
// the primary steps anywhere.tokens.scss mixes from 500 (a theme sets 500, 600 and 700)
const DERIVED = /^--any-primary-(?:50|[1-4]00|[89]00|950)$/;
let kitThemes = 0;
for (const file of THEME_FILES) {
  const text = stripComments(readFileSync(`${THEMES}/${file}`, "utf8"));
  if (!/@include\s+any-theme-components\(/.test(text)) continue;
  kitThemes++;
  const own = new Set(declarations(text).map(({ name }) => name));
  for (const name of documented) {
    if (!DERIVED.test(name) && !own.has(name)) fail("kit", `${file} does not set ${name}`);
  }
}

// ------------------------------------------------------------ colors / radius
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== "app-showcase") walk(path);
    } else if (name.endsWith(".scss")) files.push(path);
  }
};
walk(`${CORE}/components`);

/** Replaces every `var(...)` (fallbacks included) with a placeholder. */
const withoutVars = (value) => {
  let out = "";
  for (let index = 0; index < value.length; ) {
    if (value.startsWith("var(", index)) {
      let depth = 0;
      let end = index;
      for (; end < value.length; end++) {
        if (value[end] === "(") depth++;
        else if (value[end] === ")" && --depth === 0) break;
      }
      out += "VAR";
      index = end + 1;
    } else out += value[index++];
  }
  return out;
};
const NEUTRAL = /^(?:#(?:000(?:000)?|fff(?:fff)?)(?:[0-9a-f]{1,2})?|rgba?\(\s*(?:0[\s,]+0[\s,]+0|255[\s,]+255[\s,]+255)\b[^)]*\)|black|white)$/i;
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^)]*\)|\b(?:black|white|red|blue|green|gray|grey)\b/gi;
const usedShapes = new Set();

let checked = 0;
for (const file of files) {
  const component = relative(`${CORE}/components`, file).split(/[\\/]/)[0];
  const text = stripComments(readFileSync(file, "utf8"));
  // every declaration, also several on one line; custom properties and Sass variables are skipped
  for (const match of text.matchAll(/(?<![\w$-])([a-z][a-z-]*)\s*:\s*([^;{}]+)(?=[;}])/gi)) {
    const [, property, raw] = match;
    const value = withoutVars(raw);
    const where = `${relative(CORE, file).replace(/\\/g, "/")}:${text.slice(0, match.index).split("\n").length}`;
    checked++;
    for (const color of value.match(COLOR) || []) {
      if (!NEUTRAL.test(color.trim())) fail("colors", `${where} ${property}: ${raw.trim()} (use a token for ${color})`);
    }
    if (/radius/.test(property) && /\d(?:px|rem|em)\b/.test(value) && !/VAR/.test(value)) {
      const key = `${component}: ${value.trim()}`;
      if (SHAPES[key]) usedShapes.add(key);
      else fail("radius", `${where} ${property}: ${raw.trim()} (use var(--borderRadius), or list the shape in SHAPES)`);
    }
  }
}
for (const key of Object.keys(SHAPES)) if (!usedShapes.has(key)) fail("radius", `SHAPES lists "${key}" but no style uses it (stale)`);

// ------------------------------------------------------------------ declared
const sources = [];
const collect = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) collect(path);
    // a test or a showcase demo that sets a hook does not declare it
    else if (/\.(scss|tsx?)$/.test(name) && !/\.(spec|e2e)\.tsx?$/.test(name) && !/[\\/]app-showcase[\\/].*\.tsx$/.test(path)) sources.push(path);
  }
};
for (const dir of ["components", "themes", "global", "utils"]) collect(`${CORE}/${dir}`);
const declaredProperties = new Set();
for (const file of sources) {
  const text = readFileSync(file, "utf8");
  // `--name:` in styles, `"--name"` in style objects and setProperty() calls
  for (const match of text.matchAll(/(--[\w-]+)\s*:|["'](--[\w-]+)["']/g)) declaredProperties.add(match[1] || match[2]);
}
const usedHooks = new Set();
for (const file of files) {
  const text = stripComments(readFileSync(file, "utf8"));
  for (const match of text.matchAll(/var\((--[\w-]+)\s*,/g)) {
    const name = match[1];
    if (declaredProperties.has(name)) continue;
    if (HOOKS[name]) usedHooks.add(name);
    else {
      const where = `${relative(CORE, file).replace(/\\/g, "/")}:${text.slice(0, match.index).split("\n").length}`;
      fail("declared", `${where} reads ${name}, which nothing declares (its fallback always wins); use a token`);
    }
  }
}
for (const name of Object.keys(HOOKS)) if (!usedHooks.has(name)) fail("declared", `HOOKS lists ${name} but no style reads it (stale)`);

// 0.13.0 deprecated the --*RGBValue triplets and the --primary-color-h/s/l channels (#388);
// 1.0.0 removed them (#386): no theme, component or showcase script declares or reads them
for (const file of [...sources, `${CORE}/app/theme-boot.js`]) {
  const text = stripComments(readFileSync(file, "utf8"));
  for (const match of text.matchAll(/--[\w-]*RGBValue\b|--primary-color-[hsl]\b/g)) {
    const where = `${relative(CORE, file).replace(/\\/g, "/")}:${text.slice(0, match.index).split("\n").length}`;
    fail("removed", `${where} uses ${match[0]}, removed in 1.0.0: mix a seed token with color-mix()`);
  }
}

if (failures.length) {
  console.error(`[tokens] ${failures.length} problem(s):\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log(
  `[tokens] OK: ${documented.size} seed tokens, ${aliases.size} legacy aliases, ${THEME_FILES.length} themes (${kitThemes} kit), ${checked} declarations in ${files.length} component stylesheets`
);
