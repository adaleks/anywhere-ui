// The "Migrating to 1.0" guide (/migration, #384). Its rename tables come from the sets of
// deprecated-api.js (#419): the main tables list the names 0.13.0 deprecated and 1.0.0
// removed (#386), and "Deprecated since 1.0" lists the sets of the 1.x minors. The guide
// therefore lists every rename the audits know of and cannot miss one. This file only adds
// what a table cannot derive: a note on a rename whose replacement behaves a little
// differently. `npm run audit:showcase` checks that every note belongs to a listed rename and
// that the core README's tables list every rename of the 1.0 set too.

import { DEPRECATION_SETS, RENAME_KIND_IDS, guideSet, setAnchor, setRenames } from "./deprecated-api.js";

/** The release that removes the guide's names and makes `deviceMode: "auto"` the default. */
export const MIGRATION_TARGET = guideSet().removedIn;
export const MIGRATION_SINCE = guideSet().deprecatedIn;

/** The kinds of rename, in the order of the guide; `id` is the section's anchor in the guide set. */
export const RENAME_KINDS = [
  { id: "events", title: "Events" },
  { id: "parts", title: "CSS parts" },
  { id: "members", title: "Props and methods" },
];

/** Notes on single renames, per kind, keyed `<component folder>.<old name>`. */
export const RENAME_NOTES = {
  events: {
    "tree.nodeExpand": "Fires on expand and on collapse, as the old name did: `event.detail.expanded` tells which.",
  },
  parts: {
    "checkbox.any-checkbox-box":
      "`any-checkbox-box` matched only an unchecked box; `box` matches every box, so pair it with `boxChecked` for the checked state.",
  },
  members: {
    "dropdown.isOpened": "`visible` opens and closes the panel too, and `visibleChange` reports every change.",
    "multiselect.isOpened": "`visible` opens and closes the panel too, and `visibleChange` reports every change.",
    "input-text.anyAriaRequired": "`required` sets `aria-required` too, and an empty field blocks the form's submit.",
    "input-number.anyAriaRequired": "`required` sets `aria-required` too, and an empty field blocks the form's submit.",
  },
};

/**
 * The member names (old and new) that are methods, written with `()` in the guide; the
 * others are props. `npm run audit:showcase` compares it with docs.json.
 */
export const MEMBER_METHODS = new Set([
  "close", "focusFirst", "getButtonRef", "getInputElement", "getInputRef", "getNativeElement",
  "hide", "inputFocus", "open", "setFocus", "setListFocus", "show",
]);

/**
 * Every rename of a kind in a set (the guide's by default) as a row: `{ kind, component, from,
 * to, note }`, components in alphabetical order.
 */
export const migrationRenames = (kind, set = guideSet()) => {
  const names = setRenames(set, kind);
  return Object.keys(names)
    .sort()
    .flatMap((component) =>
      Object.entries(names[component]).map(([from, to]) => ({
        kind,
        component,
        from,
        to,
        note: RENAME_NOTES[kind]?.[`${component}.${from}`] ?? "",
      }))
    );
};

/** Sorted copies, so the codemod's rules do not change with the order of the source objects. */
const sorted = (value) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])]))
    : value;

/**
 * The rules of the @anywhere-ui/migrate codemod (#410), one entry per set, oldest first:
 * `{ version, events, parts, members, methods, notes }`. `methods` lists the member names (old
 * and new) that are methods (`el.show()`, not an attribute), `notes` the set's own notes and,
 * for a set after the guide's, `anchors` points its reports to the guide's tables of that set.
 * scripts/build-migrate-rules.mjs writes them to packages/migrate/src/rules.js.
 */
export const codemodReleases = (sets = DEPRECATION_SETS) =>
  [...sets]
    .sort((a, b) => a.deprecatedIn.localeCompare(b.deprecatedIn, undefined, { numeric: true }))
    .map((set) => {
      const members = setRenames(set, "members");
      const notes = {};
      for (const kind of RENAME_KIND_IDS) {
        for (const [key, note] of Object.entries(RENAME_NOTES[kind] ?? {})) {
          const [component, from] = [key.slice(0, key.indexOf(".")), key.slice(key.indexOf(".") + 1)];
          if (setRenames(set, kind)[component]?.[from]) (notes[kind] ??= {})[key] = note;
        }
      }
      const anchors = Object.fromEntries(RENAME_KIND_IDS.map((kind) => [kind, setAnchor(set, kind)]));
      return {
        version: set.deprecatedIn,
        events: sorted(setRenames(set, "events")),
        parts: sorted(setRenames(set, "parts")),
        members: sorted(members),
        methods: [
          ...new Set(
            Object.values(members)
              .flatMap((renames) => Object.entries(renames).flat())
              .filter((name) => MEMBER_METHODS.has(name))
          ),
        ].sort(),
        notes: sorted(notes),
        ...(RENAME_KIND_IDS.some((kind) => anchors[kind] !== kind) ? { anchors } : {}),
      };
    });

/**
 * The frameworks the events table can show the names for, as their templates write them;
 * `usage` is the longer form of the Frameworks section, where it differs.
 */
export const EVENT_SYNTAX = [
  { id: "html", label: "HTML / JS", format: (name) => name, usage: (name) => `addEventListener("${name}", …)` },
  { id: "react", label: "React", format: (name) => `on${name.charAt(0).toUpperCase()}${name.slice(1)}` },
  { id: "vue", label: "Vue", format: (name) => `@${name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}` },
  { id: "angular", label: "Angular", format: (name) => `(${name})` },
  { id: "svelte", label: "Svelte", format: (name) => `on${name.charAt(0).toUpperCase()}${name.slice(1)}` },
];
