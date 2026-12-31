// @anywhere-ui/migrate (#410): rewrites the deprecated AnywhereUI names in an app's own files.
//
// Three passes over a file's text, each on its own kind of syntax:
// 1. the attributes of AnywhereUI elements and wrappers (`<any-data-table (rowClick)=…>`,
//    `<AnyDataTable onRowClick={…}>`, `@row-click`, `on:rowClick`, `is-opened`, …): the
//    element tells which component the name belongs to, so every rename applies there;
// 2. script code: `addEventListener("rowClick")`, `.getButtonRef()`, `.isOpened`; names too
//    generic to rename outside an element (`show()`, `hide()`, `"accept"`) are reported;
// 3. CSS parts: `::part(any-button)`, also inside a Tailwind arbitrary variant.
// What cannot be rewritten safely (light DOM selectors into the inputs, the removed theme
// channels) is reported with the section of the migration guide that explains it.

import { RELEASES } from "./rules.js";

export const GUIDE = "https://adaleks.github.io/anywhere-ui-showcase-production/migration";

/** The extensions the codemod reads. */
export const FILE_EXTENSIONS = [
  ".html", ".htm", ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts",
  ".vue", ".svelte", ".css", ".scss", ".sass", ".less",
];

/** Folders that hold dependencies or build output, never the app's sources. */
export const IGNORED_DIRECTORIES = new Set([
  "node_modules", ".git", "dist", "build", "www", "out", "coverage", ".angular", ".next", ".nuxt",
  ".output", ".svelte-kit", ".vercel", ".netlify", ".cache", ".turbo", ".parcel-cache",
]);

/** Whether the codemod reads a file (declaration files and minified bundles are skipped). */
export const isSupportedFile = (path) => {
  const name = path.toLowerCase();
  if (name.endsWith(".d.ts") || name.endsWith(".min.js") || name.endsWith(".min.css")) return false;
  return FILE_EXTENSIONS.some((extension) => name.endsWith(extension));
};

// Names that also mean something else outside an AnywhereUI element: rewritten in an element's
// attributes, where the element names the component, but only reported in script code, where
// `toast.show()` keeps its name, `"accept"` is a common event and `state.isOpened` may be the
// app's own field.
const GENERIC = new Set(["accept", "reject", "show", "hide", "isOpened", "focusFirst", "inputFocus", "noDataText"]);

const kebab = (name) => name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
const capitalize = (name) => name.charAt(0).toUpperCase() + name.slice(1);
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ------------------------------------------------------------------------------ the rules

/**
 * Every rename of the releases, oldest first: `{ version, kind, component, from, to, method,
 * note, anchor }`; `anchor` is the guide's section for it.
 */
const renamesOf = (releases) =>
  releases.flatMap((release) =>
    ["events", "parts", "members"].flatMap((kind) =>
      Object.entries(release[kind]).flatMap(([component, renames]) =>
        Object.entries(renames).map(([from, to]) => ({
          version: release.version,
          kind,
          component,
          from,
          to,
          method: kind === "members" && release.methods.includes(from),
          note: release.notes?.[kind]?.[`${component}.${from}`] ?? "",
          anchor: release.anchors?.[kind] ?? kind,
        }))
      )
    )
  );

/** The attribute spellings of a rename on its element, old → new. */
const attributeForms = (rename) => {
  const { from, to } = rename;
  if (rename.kind === "events") {
    return [
      [`(${from})`, `(${to})`], // Angular
      [`@${from}`, `@${to}`], // Vue (camelCase), Lit
      [`@${kebab(from)}`, `@${kebab(to)}`], // Vue
      [`v-on:${from}`, `v-on:${to}`],
      [`v-on:${kebab(from)}`, `v-on:${kebab(to)}`],
      [`on:${from}`, `on:${to}`], // Svelte 4
      [`on${capitalize(from)}`, `on${capitalize(to)}`], // React and Svelte wrappers
      [`on${from}`, `on${to}`], // React 19 and Svelte 5 on the any-* tags
    ];
  }
  if (rename.kind === "members" && !rename.method) {
    return [
      [from, to], // JSX, Svelte, Vue and the property-style attribute
      [kebab(from), kebab(to)], // HTML attribute
      [`[${from}]`, `[${to}]`], // Angular
      [`[(${from})]`, `[(${to})]`],
      [`:${from}`, `:${to}`], // Vue
      [`:${kebab(from)}`, `:${kebab(to)}`],
      [`v-bind:${from}`, `v-bind:${to}`],
      [`v-bind:${kebab(from)}`, `v-bind:${kebab(to)}`],
      [`bind:${from}`, `bind:${to}`], // Svelte
      [`.${from}`, `.${to}`], // Lit property binding
    ];
  }
  return [];
};

/**
 * The rules of `releases` (the shape of rules.js) indexed for the passes: `{ renames,
 * attributes, events, methods, props, parts }`. migrateSource() takes them as its third
 * argument, so a test can run the codemod on rules of its own.
 */
export const compileRules = (releases) => {
  const renames = renamesOf(releases);
  // per component folder: attribute name → { to, rename }
  const attributes = new Map();
  for (const rename of renames) {
    const map = attributes.get(rename.component) ?? new Map();
    for (const [from, to] of attributeForms(rename)) if (!map.has(from)) map.set(from, { to, rename });
    attributes.set(rename.component, map);
  }
  // old name → the renames that use it, per kind (one old name can belong to several components)
  const byOldName = (kind, filter = () => true) => {
    const map = new Map();
    for (const rename of renames.filter((candidate) => candidate.kind === kind && filter(candidate))) {
      map.set(rename.from, [...(map.get(rename.from) ?? []), rename]);
    }
    return map;
  };
  return {
    renames,
    attributes,
    events: byOldName("events"),
    methods: byOldName("members", (rename) => rename.method),
    props: byOldName("members", (rename) => !rename.method),
    parts: byOldName("parts"),
  };
};

/** The single new name of an old one, or null when the components disagree. */
const unique = (renames) => (new Set(renames.map((rename) => rename.to)).size === 1 ? renames[0].to : null);

/** `any-data-table` / `AnyDataTable` → `data-table`, when it names a component with renames. */
const componentOf = (tag, rules) => {
  const name = tag.startsWith("any-") ? tag.slice(4) : kebab(tag.slice(3)).replace(/^-/, "");
  return rules.attributes.has(name) ? name : null;
};

/** The rules of the published releases (rules.js). */
const RULES = compileRules(RELEASES);

/** Every rename of every release, oldest first: `{ version, kind, component, from, to, method, note, anchor }`. */
export const RENAMES = RULES.renames;

// ---------------------------------------------------------------------------- the passes

/** Line and column (1-based) of an offset. */
const position = (source, offset) => {
  const before = source.slice(0, offset);
  const line = before.split("\n").length;
  return { line, column: offset - before.lastIndexOf("\n") };
};

/** Applies non-overlapping edits `{ start, end, text }` to `source`. */
const applyEdits = (source, edits) => {
  let result = "";
  let last = 0;
  for (const edit of [...edits].sort((a, b) => a.start - b.start)) {
    if (edit.start < last) continue;
    result += source.slice(last, edit.start) + edit.text;
    last = edit.end;
  }
  return result + source.slice(last);
};

/**
 * The attributes of the AnywhereUI elements in `source`: `{ name, start, end, component }`.
 * Scans each opening tag to its `>`, skipping quoted values and `{…}` expressions (JSX,
 * Svelte), so a `>` inside a handler does not end the tag.
 */
const elementAttributes = (source, rules) => {
  const found = [];
  const tagPattern = /<(any-[a-z0-9-]+|Any[A-Z][A-Za-z0-9]*)(?=[\s/>])/g;
  let match;
  while ((match = tagPattern.exec(source))) {
    const component = componentOf(match[1], rules);
    let index = match.index + match[0].length;
    if (!component) continue;
    while (index < source.length) {
      const char = source[index];
      if (char === ">" || (char === "/" && source[index + 1] === ">")) break;
      if (/\s/.test(char)) {
        index++;
        continue;
      }
      if (char === '"' || char === "'") {
        index = skipString(source, index);
        continue;
      }
      if (char === "{") {
        index = skipBraces(source, index);
        continue;
      }
      if (char === "=") {
        index++;
        continue;
      }
      const name = /^[^\s=>"'{}]+/.exec(source.slice(index))?.[0];
      if (!name) {
        index++;
        continue;
      }
      // `/>` right after an unquoted name
      const clean = name.endsWith("/") && source[index + name.length] === ">" ? name.slice(0, -1) : name;
      found.push({ name: clean, start: index, end: index + clean.length, component });
      index += clean.length;
    }
    tagPattern.lastIndex = index;
  }
  return found;
};

/** The index after the string that starts at `start` (', " or `). */
const skipString = (source, start) => {
  const quote = source[start];
  let index = start + 1;
  while (index < source.length && source[index] !== quote) index += source[index] === "\\" ? 2 : 1;
  return index + 1;
};

/** The index after the `{…}` that starts at `start`, with nested braces and strings. */
const skipBraces = (source, start) => {
  let depth = 0;
  let index = start;
  while (index < source.length) {
    const char = source[index];
    if (char === '"' || char === "'" || char === "`") {
      index = skipString(source, index);
      continue;
    }
    if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return index + 1;
    index++;
  }
  return index;
};

/** An attribute's rename on its component: exact, or without Vue (`.stop`) / Svelte (`|once`) modifiers. */
const attributeRename = (component, name, rules) => {
  const map = rules.attributes.get(component);
  if (map.has(name)) return { ...map.get(name), suffix: "" };
  const split = /^((?:@|v-on:|on:)[^.|]+)([.|].*)$/.exec(name);
  if (split && map.has(split[1])) return { ...map.get(split[1]), suffix: split[2] };
  return null;
};

/**
 * Whether a file uses AnywhereUI at all (a tag, a wrapper, an import, a selector or a part):
 * nothing else is touched. `any-hover` / `any-pointer` are CSS media features.
 */
const usesAnywhereUI = (source) =>
  /@anywhere-ui\/|<\/?any-[a-z]|\bAny[A-Z][A-Za-z]*\b|::part\(|(?:^|[\s"'`(,>])any-(?!hover\b|pointer\b)[a-z][a-z0-9-]*/m.test(source);

/** `text` with its CSS comments (and `//` lines of Sass and Less) blanked out, at the same offsets. */
const blankComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*/g, (comment) => comment.replace(/[^\n]/g, " "));

/** The ranges of `source` that hold CSS selectors: a stylesheet, `<style>` blocks, querySelector() strings. */
const selectorRanges = (source, file) => {
  if (!file || /\.(css|scss|sass|less)$/i.test(file)) return [[0, source.length]];
  const ranges = [];
  for (const match of source.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style>/g)) {
    const start = match.index + match[1].length;
    ranges.push([start, start + match[2].length]);
  }
  for (const match of source.matchAll(/querySelector(?:All)?\(\s*(["'`])((?:(?!\1).)*)\1/g)) {
    const start = match.index + match[0].indexOf(match[2], match[0].indexOf("(") + 1);
    ranges.push([start, start + match[2].length]);
  }
  return ranges;
};

/**
 * Migrates one file's text. Returns the new text, the renames made (`{ line, column, kind,
 * from, to, components, note }`) and the reports (`{ line, column, message, guide }`) of what
 * needs a hand. `rules` defaults to the published releases (rules.js, see compileRules()).
 */
export const migrateSource = (source, file = "", rules = RULES) => {
  const changes = [];
  const reports = [];
  if (!usesAnywhereUI(source)) return { code: source, changes, reports };

  // `from` / `to` as written in the file (`@row-click`), `name` the deprecated name (`rowClick`)
  const record = (offset, rename, from, to, components = [rename.component]) =>
    changes.push({ ...position(source, offset), kind: rename.kind, name: rename.from, from, to, components, note: rename.note, file });
  // `renames` ties a report to the deprecated name it is about
  const report = (offset, message, anchor, renames = []) =>
    reports.push({
      ...position(source, offset),
      message,
      guide: `${GUIDE}#${anchor}`,
      file,
      ...(renames.length ? { kind: renames[0].kind, name: renames[0].from, components: components(renames) } : {}),
    });
  const edits = [];
  const taken = (start, end) => edits.some((edit) => start < edit.end && end > edit.start);

  // 1. attributes of AnywhereUI elements and wrappers
  for (const attribute of elementAttributes(source, rules)) {
    const found = attributeRename(attribute.component, attribute.name, rules);
    if (!found) continue;
    const text = found.to + found.suffix;
    edits.push({ start: attribute.start, end: attribute.end, text });
    record(attribute.start, found.rename, attribute.name, text);
  }

  // 2. script code
  const listener = /\b((?:add|remove)EventListener\s*\(\s*)(["'`])([A-Za-z]+)\2/g;
  for (const match of source.matchAll(listener)) {
    const renames = rules.events.get(match[3]);
    if (!renames) continue;
    const start = match.index + match[1].length + 1;
    const to = unique(renames);
    if (GENERIC.has(match[3]) || !to) {
      if (mentions(source, renames)) {
        report(start, `"${match[3]}" is a deprecated event of ${names(renames)}: listen to "${options(renames)}" if this is one of them`, renames[0].anchor, renames);
      }
      continue;
    }
    if (taken(start, start + match[3].length)) continue;
    edits.push({ start, end: start + match[3].length, text: to });
    record(start, renames[0], match[3], to, components(renames));
  }
  for (const [map, pattern] of [
    [rules.methods, /(\??\.\s*)([A-Za-z]+)(?=\s*\()/g],
    [rules.props, /(\??\.)([A-Za-z]+)\b(?!\s*\()/g],
  ]) {
    for (const match of source.matchAll(pattern)) {
      const renames = map.get(match[2]);
      if (!renames) continue;
      const start = match.index + match[1].length;
      if (taken(start, start + match[2].length)) continue;
      const to = unique(renames);
      if (GENERIC.has(match[2]) || !to) {
        // reported only where a component that had the name is used; `toast.show()` keeps its name
        const object = /([A-Za-z_$][\w$]*)\s*$/.exec(source.slice(0, match.index))?.[1];
        if (object !== "toast" && mentions(source, renames)) {
          const call = map === rules.methods ? "()" : "";
          report(start, `${match[2]}${call} is deprecated on ${names(renames)}: use ${options(renames, call)} if this is one of them`, renames[0].anchor, renames);
        }
        continue;
      }
      edits.push({ start, end: start + match[2].length, text: to });
      record(start, renames[0], match[2], to, components(renames));
    }
  }

  // 3. CSS parts: `::part(a b)`, also in a Tailwind arbitrary variant (`[&::part(any-ink)]:…`)
  for (const match of source.matchAll(/(?:(any-[a-z0-9-]+))?::part\(([^)]*)\)/g)) {
    const host = match[1] ? componentOf(match[1], rules) ?? match[1].slice(4) : null;
    let offset = match.index + match[0].indexOf("(") + 1;
    for (const token of match[2].split(/(\s+|_)/)) {
      const renames = rules.parts.get(token);
      const own = renames?.filter((rename) => rename.component === host);
      const chosen = own?.length ? own : renames;
      const to = chosen && unique(chosen);
      if (to && !taken(offset, offset + token.length)) {
        edits.push({ start: offset, end: offset + token.length, text: to });
        record(offset, chosen[0], token, to, components(chosen));
      } else if (renames) {
        report(offset, `::part(${token}) is deprecated: use ${options(renames)} (it depends on the component)`, renames[0].anchor, renames);
      }
      offset += token.length;
    }
  }

  // what needs a hand
  const inputs = /any-input-(?:text|number)\b[^{};,"'`]*?[\s>+~]+input\b|any-input-textarea\b[^{};,"'`]*?[\s>+~]+textarea\b/g;
  for (const [start, end] of selectorRanges(source, file)) {
    for (const match of blankComments(source.slice(start, end)).matchAll(inputs)) {
      report(start + match.index, `"${match[0].trim()}" no longer reaches the field, which is in the shadow DOM since 0.13.0: style it through ::part(input) / ::part(textarea), pt or externalStyles`, "shadow-inputs");
    }
  }
  for (const match of source.matchAll(/--[A-Za-z-]*RGBValue\b|--primary-color-[hsl]\b/g)) {
    report(match.index, `${match[0]} was removed in 1.0.0 (deprecated in 0.13.0): mix the seed token with color-mix() (color-mix(in srgb, var(--any-primary-500) 12%, transparent))`, "theming");
  }

  const order = (a, b) => a.line - b.line || a.column - b.column;
  return { code: applyEdits(source, edits), changes: changes.sort(order), reports: reports.sort(order) };
};

const components = (renames) => [...new Set(renames.map((rename) => rename.component))];
const names = (renames) => components(renames).map((component) => `any-${component}`).join(", ");
const options = (renames, suffix = "") =>
  [...new Set(renames.map((rename) => `${rename.to}${suffix}`))].join(" / ");
/** Whether the file uses one of the components of `renames` (tag or wrapper). */
const mentions = (source, renames) =>
  components(renames).some((component) =>
    new RegExp(`any-${escapeRegExp(component)}\\b|Any${component.split("-").map(capitalize).join("")}\\b`).test(source)
  );

/** Whether the files mention a device mode: without one, 1.0.0's "auto" default applies to them. */
export const setsDeviceMode = (source) => /deviceMode|device-mode|setDeviceMode/.test(source);
