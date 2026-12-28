// The "Migrating to 1.0" guide (/migration, #384). Its rename tables come from
// deprecated-api.js, the names the components still accept until 1.0.0 removes them (#386),
// so the guide lists every rename the audits know of and cannot miss one. This file only adds
// what a table cannot derive: a note on a rename whose replacement behaves a little
// differently. `npm run audit:showcase` checks that every note belongs to a listed rename and
// that the core README's tables list every rename too.

import {
  DEPRECATED_EVENTS,
  DEPRECATED_MEMBERS,
  DEPRECATED_PARTS,
  DEPRECATED_SINCE,
  DEPRECATION_ISSUES,
} from "./deprecated-api.js";

/** The release that removes the deprecated names and makes `deviceMode: "auto"` the default. */
export const MIGRATION_TARGET = "1.0.0";
export const MIGRATION_SINCE = DEPRECATED_SINCE;

/** The kinds of rename, in the order of the guide; `id` is the section's anchor. */
export const RENAME_KINDS = [
  { id: "events", names: DEPRECATED_EVENTS, issue: DEPRECATION_ISSUES.events, title: "Events" },
  { id: "parts", names: DEPRECATED_PARTS, issue: DEPRECATION_ISSUES.parts, title: "CSS parts" },
  { id: "members", names: DEPRECATED_MEMBERS, issue: DEPRECATION_ISSUES.members, title: "Props and methods" },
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

/** Every rename as a row: `{ kind, component, from, to, note }`, components in alphabetical order. */
export const migrationRenames = (kind) => {
  const { names } = RENAME_KINDS.find((candidate) => candidate.id === kind);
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
