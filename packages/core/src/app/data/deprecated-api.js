// The public names AnywhereUI renamed, one set per release that deprecated names (#419). A
// minor release deprecates a name: the old name keeps working next to the new one and is
// marked `@deprecated`. The next major removes it (README "Versioning", #387). The sets stay
// as the history of the renames:
// - the migration guide (#384) renders its tables from them;
// - `npx @anywhere-ui/migrate` (#410) builds its rules from them (`npm run build:migrate-rules`);
// - the showcase lists them on the component pages and in the release notes (changes.js, #407).
// `npm run audit:api` and `npm run audit:pt` (through scripts/deprecated-api.mjs) accept a
// `@deprecated` name only when a set that is not removed yet lists it. They fail when a removed
// name comes back.
//
// A new deprecation goes into the set of the minor that deprecates it (add the set when that
// minor has none yet):
//   { deprecatedIn: "1.2.0", removedIn: "2.0.0", issues: { members: 123 }, members: { … } }
// The major that removes the names adds `removalIssue` to the set. That turns its entries into
// breaking changes, and the audits then require the old names to be gone.

import { compareVersions } from "./release-notes.js";

/** The kinds of rename, in the order of the guide. */
export const RENAME_KIND_IDS = ["events", "parts", "members"];

export const DEPRECATION_SETS = [
  {
    // 0.13.0, the release candidate, renamed what did not follow the conventions and kept every
    // old name working; 1.0.0 removed them (#386)
    deprecatedIn: "0.13.0",
    removedIn: "1.0.0",
    issues: { events: 381, parts: 382, members: 394 },
    removalIssue: 386,

    // the old event names #381 renamed; 0.13.0 emitted both, with the same detail
    events: {
      "confirm-dialog": { accept: "aOnAccept", reject: "aOnReject" },
      "data-table": {
        columnReorder: "aOnColumnReorder", columnResize: "aOnColumnResize", editCancel: "aOnEditCancel",
        editComplete: "aOnEditComplete", editInit: "aOnEditInit", lazyLoad: "aOnLazyLoad",
        rowClick: "aOnRowClick", rowContextMenu: "aOnRowContextMenu", rowDblClick: "aOnRowDblClick",
        rowGroupToggle: "aOnRowGroupToggle", rowReorder: "aOnRowReorder", rowToggle: "aOnRowToggle",
        stateRestore: "aOnStateRestore",
      },
      slider: { slideEnd: "aOnSlideEnd" },
      tree: { nodeExpand: "aOnNodeToggle", nodeSelect: "aOnNodeSelect" },
      // clusterWillChange reads like a state change but is none: aOn, like the rest
      "virtual-scroller": {
        clusterChanged: "aOnClusterChange", clusterWillChange: "aOnClusterWillChange",
        scrollingProgress: "aOnScrollProgress",
      },
    },

    // the old any-* CSS part aliases #382 replaced with the Pass Through names; 0.13.0 rendered both
    parts: {
      badge: { "any-badge": "badge" },
      button: { "any-button": "root", "any-button-label": "label", "any-ink": "ink" },
      checkbox: { "any-checkbox-box": "box", "any-checkbox-box-highlight": "boxChecked" },
      dropdown: { "any-dropdown": "root", "any-dropdown-focused": "rootFocused", "any-ink": "ink" },
      "input-number": { "any-inputtext": "input" },
      "input-text": { "any-inputtext": "input" },
      listbox: { "any-checkbox-box-highlight": "boxChecked", "any-ink": "ink" },
      multiselect: { "any-ink": "ink" },
      "ripple-effect": { "any-ink": "ink" },
      "tab-view": { "any-ink": "ink" },
    },

    // the props and methods #394 renamed; in 0.13.0 the old member forwarded to the new one
    members: {
      button: { getButtonRef: "getNativeElement" },
      checkbox: { inputFocus: "setFocus" },
      "date-picker": { show: "open", hide: "close" },
      dropdown: { isOpened: "visible" },
      "input-number": { anyAriaRequired: "required" },
      "input-switch": { ariaLabeledBy: "ariaLabelledBy" },
      "input-text": { getInputRef: "getNativeElement", anyAriaRequired: "required" },
      "input-textarea": { getInputElement: "getNativeElement" },
      listbox: { setListFocus: "setFocus" },
      menu: { focusFirst: "setFocus" },
      multiselect: { isOpened: "visible" },
      popover: { show: "open" },
      tooltip: { show: "open", hide: "close" },
      "virtual-scroller": { noDataText: "emptyMessage" },
    },
  },
];

/** The major release whose names the guide's main tables list ("Migrating to 1.0"). */
export const GUIDE_REMOVED_IN = "1.0.0";

/** Negative when a is newer than b, positive when b is newer ("x.y.z" versions). */
const compare = compareVersions;

/** The renames of a kind in a set: `{ component: { old: new } }`. */
export const setRenames = (set, kind) => set[kind] ?? {};

/** Whether the major release that removes the set's names has removed them. */
export const isRemoved = (set) => Number.isInteger(set.removalIssue);

/** The set the guide's main tables list. */
export const guideSet = (sets = DEPRECATION_SETS) => sets.find((set) => set.removedIn === GUIDE_REMOVED_IN);

/** The sets deprecated after the guide's major release, oldest first. */
export const laterSets = (sets = DEPRECATION_SETS) =>
  sets.filter((set) => compare(set.deprecatedIn, GUIDE_REMOVED_IN) < 0).sort((a, b) => compare(b.deprecatedIn, a.deprecatedIn));

/**
 * The anchor of a kind's table in the migration guide. The guide set has `#events`, `#parts`
 * and `#members`. A later set's tables sit in the "Deprecated since 1.0" section, under
 * `#events-1-2-0` and so on.
 */
export const setAnchor = (set, kind) =>
  set.removedIn === GUIDE_REMOVED_IN ? kind : `${kind}-${set.deprecatedIn.replace(/\./g, "-")}`;

/**
 * The set that renames a name (`kind` "events", "parts" or "members"): `{ set, to }`, the newest
 * set first, or null.
 */
export const findRename = (kind, component, name, sets = DEPRECATION_SETS) => {
  for (const set of [...sets].sort((a, b) => compare(a.deprecatedIn, b.deprecatedIn))) {
    const to = setRenames(set, kind)[component]?.[name];
    if (to) return { set, to };
  }
  return null;
};

/**
 * What is wrong with the sets themselves, as messages (empty when they are fine):
 * - versions must be x.y.0;
 * - a set is deprecated in a minor (a major removes names, it does not deprecate them) and
 *   removed in the next major;
 * - each release has one set, with an issue per kind it renames;
 * - a set that is not removed yet stays after its major (`removalIssue` added there);
 * - a new name is not an old name of the same kind;
 * - a name is renamed once.
 */
export const setProblems = (sets = DEPRECATION_SETS, version = "") => {
  const problems = [];
  const seen = new Set();
  const renamed = new Map();
  for (const set of sets) {
    const where = `deprecated-api.js ${set.deprecatedIn}`;
    if (!/^\d+\.\d+\.0$/.test(set.deprecatedIn ?? "") || !/^\d+\.0\.0$/.test(set.removedIn ?? "")) {
      problems.push(`${where}: deprecatedIn must be a minor x.y.0 and removedIn a major x.0.0`);
      continue;
    }
    const [major, minor] = set.deprecatedIn.split(".").map(Number);
    if (minor === 0 && major > 0) problems.push(`${where}: a major release removes names; deprecate them in a minor`);
    if (set.removedIn !== `${major + 1}.0.0`) problems.push(`${where}: removedIn must be the next major, ${major + 1}.0.0`);
    if (seen.has(set.deprecatedIn)) problems.push(`${where}: one set per release`);
    seen.add(set.deprecatedIn);
    if (set.removalIssue !== undefined && !Number.isInteger(set.removalIssue)) problems.push(`${where}: removalIssue must be an issue number`);
    if (version && !isRemoved(set) && compare(version, set.removedIn) <= 0) {
      problems.push(`${where}: ${version} is past ${set.removedIn}, which removes these names: remove them and add removalIssue`);
    }
    for (const kind of RENAME_KIND_IDS) {
      const renames = setRenames(set, kind);
      if (!Object.keys(renames).length) continue;
      if (!Number.isInteger(set.issues?.[kind])) problems.push(`${where}: issues.${kind} must name the issue that renamed them`);
      const oldNames = new Set(Object.values(renames).flatMap((names) => Object.keys(names)));
      for (const [component, names] of Object.entries(renames)) {
        for (const [from, to] of Object.entries(names)) {
          if (oldNames.has(to)) problems.push(`${where} ${kind} ${component}: ${from} → ${to}, but ${to} is a deprecated name too`);
          const key = `${kind} ${component} ${from}`;
          if (renamed.has(key)) problems.push(`${where} ${kind} ${component}: ${from} is renamed in ${renamed.get(key)} already`);
          renamed.set(key, set.deprecatedIn);
        }
      }
    }
  }
  return problems;
};
