// What changed on a showcase page (#407). The sidebar and the /components cards show a
// badge (New, Updated, Breaking), a page lists its changes under the header and the release
// notes list the deprecations and breaking changes of a version. Deprecations get no badge:
// nothing breaks yet and most components have one, so they are listed on the page only; their
// removal in the next major is a breaking change and gets one.
//
// Entries stay as history. The showcase shows those of the latest release and of the next
// one: the version in packages/core/package.json (the footer's #any-ui-version) and anything
// newer. A badge therefore disappears on its own one release later; there is nothing to
// clean up. A change that is not released yet is marked as upcoming.
//
// Add an entry for a new component or guide page (`new`), a feature or behaviour change a
// reader of the page should notice (`updated`) and a removed or changed public API
// (`breaking`). The renames are not listed here: they come from the sets of deprecated-api.js
// (#419), which give each component and kind a deprecation in the set's minor and, once the
// major has removed the names (`removalIssue`), the removal there.
// `npm run audit:showcase` checks the routes, types, versions and issues.

import { DEPRECATION_SETS, isRemoved, setAnchor, setRenames } from "./deprecated-api.js";
import { compareVersions } from "./release-notes.js";

/** The change types; `label` is the badge, `heading` titles the list of a page. */
export const CHANGE_TYPES = {
  breaking: { label: "Breaking", heading: "Breaking changes", icon: "fa-solid:exclamation-triangle" },
  deprecated: { label: "Deprecations", heading: "Deprecations", icon: "fa-solid:history" },
  new: { label: "New", heading: "New", icon: "fa-solid:star" },
  updated: { label: "Updated", heading: "Updated", icon: "fa-solid:sync-alt" },
};

/** A page shows one badge: the first of these types it has (deprecations are listed, not badged). */
export const BADGE_PRIORITY = ["breaking", "new", "updated"];

/** The order of a page's list. */
const LIST_ORDER = ["breaking", "new", "updated", "deprecated"];

export const PAGE_CHANGES = [
  // 1.2.0
  {
    path: "/input-text",
    version: "1.2.0",
    type: "updated",
    text: "An icon, a unit or a button inside the box with the fieldStart and fieldEnd slots, and floatLabel takes over, on or in next to true, with a slide, a fade or no animation (floatLabelAnimation); the placeholder no longer lies under the resting label.",
    issue: 431,
  },
  {
    path: "/input-number",
    version: "1.2.0",
    type: "updated",
    text: "An icon or a unit inside the box with the fieldStart and fieldEnd slots, and floatLabel takes over, on or in next to true, with a slide, a fade or no animation (floatLabelAnimation).",
    issue: 431,
  },
  {
    path: "/textarea",
    version: "1.2.0",
    type: "updated",
    text: "floatLabel takes over, on or in next to true, with a slide, a fade or no animation (floatLabelAnimation), and the resting label stands on the first line.",
    issue: 431,
  },
  {
    path: "/password",
    version: "1.2.0",
    type: "updated",
    text: "A label prop with a floating label (floatLabel: over, on or in; floatLabelAnimation: slide, fade or none), and an icon or a button inside the box with the fieldStart and fieldEnd slots.",
    issue: 431,
  },
  {
    path: "/input-mask",
    version: "1.2.0",
    type: "updated",
    text: "A label prop with a floating label (floatLabel: over, on or in; floatLabelAnimation: slide, fade or none), and an icon or a button inside the box with the fieldStart and fieldEnd slots.",
    issue: 431,
  },
  {
    path: "/autocomplete",
    version: "1.2.0",
    type: "updated",
    text: "A label prop with a floating label (floatLabel: over, on or in; floatLabelAnimation: slide, fade or none), and an icon or a button inside the box with the fieldStart and fieldEnd slots.",
    issue: 431,
  },
  {
    path: "/date-picker",
    version: "1.2.0",
    type: "updated",
    text: "A label prop with a floating label (floatLabel: over, on or in; floatLabelAnimation: slide, fade or none), and an icon or a button inside the box with the fieldStart and fieldEnd slots.",
    issue: 431,
  },
  {
    path: "/dropdown",
    version: "1.2.0",
    type: "updated",
    text: "A label prop with a floating label (floatLabel: over, on or in; floatLabelAnimation: slide, fade or none), and an icon or a button inside the box with the fieldStart and fieldEnd slots.",
    issue: 431,
  },
  {
    path: "/multiselect",
    version: "1.2.0",
    type: "updated",
    text: "A label prop with a floating label (floatLabel: over, on or in; floatLabelAnimation: slide, fade or none), and an icon or a button inside the box with the fieldStart and fieldEnd slots.",
    issue: 431,
  },
  {
    path: "/date-picker",
    version: "1.2.0",
    type: "updated",
    text: "The hour, minute and AM/PM lists are the kit's own Dropdown and follow the theme; on phones each opens in its own sheet.",
    issue: 472,
  },
  {
    path: "/paginator",
    version: "1.2.0",
    type: "updated",
    text: "The rows-per-page list is the kit's own Dropdown and follows the theme, in DataTable and TreeTable too.",
    issue: 472,
  },
  {
    path: "/dropdown",
    version: "1.2.0",
    type: "updated",
    text: "An option can have the value 0, Home, End and typed text pick an option, the open list starts at the chosen one, ariaLabel names a dropdown without a label, and the field is one Tab stop.",
    issue: 472,
  },
  {
    path: "/splitter",
    version: "1.2.0",
    type: "new",
    text: "Resizable panels side by side or one below the other: drag the gutters or move them with the arrow keys, set minimum sizes, and keep the sizes with stateKey. On phones the panels stack.",
    issue: 430,
  },
  {
    path: "/theming",
    version: "1.2.0",
    type: "updated",
    text: "Four new themes, Haven, Ledger, Poster and Atelier, in light and dark, and seed tokens for their structure: density, border widths, field style, container radius, heading font and three levels of elevation.",
    issue: 459,
  },
  {
    path: "/toolbar",
    version: "1.2.0",
    type: "new",
    text: "A bar of actions in start, center and end groups with role=\"toolbar\": the arrow keys move between its controls, and on a narrow screen it wraps or scrolls instead of widening the page.",
    issue: 429,
  },
  {
    path: "/panel",
    version: "1.2.0",
    type: "new",
    text: "A container with a header: header actions, a footer and a toggle button that collapses and expands the content with an animated height, the ARIA of Accordion and a touch-sized toggle on phones.",
    issue: 428,
  },
  {
    path: "/fieldset",
    version: "1.2.0",
    type: "new",
    text: "Groups related controls under a legend in a native fieldset; with toggleable the legend becomes a button that collapses and expands the content.",
    issue: 428,
  },
  {
    path: "/card",
    version: "1.2.0",
    type: "new",
    text: "A content container: media on top, a title and a subtitle from props or slots, the content and a footer for actions, with tokens for its look and a roomier layout on phones.",
    issue: 427,
  },
  // 1.1.0
  {
    path: "/tree-table",
    version: "1.1.0",
    type: "new",
    text: "Hierarchical rows in columns: expansion with lazy children, single, multiple and checkbox selection with a partial state, sorting and filtering that keep the hierarchy, and the keyboard of a treegrid.",
    issue: 277,
  },
  {
    path: "/setup",
    version: "1.1.0",
    type: "updated",
    text: "Server-side rendering draws the data of object and array props: `options`, `items`, `nodes` and a DataTable's rows and columns take JSON in their attribute, which the Next.js, Nuxt, Angular and SvelteKit integrations write.",
    issue: 339,
  },
  {
    path: "/rating",
    version: "1.1.0",
    type: "new",
    text: "A star rating: a form control with the keyboard of a radio group, a hover preview, custom icons and touch-sized stars.",
    issue: 426,
  },
  {
    path: "/input-otp",
    version: "1.1.0",
    type: "new",
    text: "A one-time code input: cells that act as one form control, with paste, the code from a text message, digits only and a masked PIN.",
    issue: 425,
  },
  {
    path: "/input-mask",
    version: "1.1.0",
    type: "new",
    text: "A text field in a fixed format (phone numbers, dates, IDs) with optional parts, raw or formatted values and an incomplete value reported to the form.",
    issue: 424,
  },
  {
    path: "/divider",
    version: "1.1.0",
    type: "new",
    text: "A horizontal or vertical separator with solid, dashed or dotted lines and optional content placed at the start, center or end.",
    issue: 423,
  },
  {
    path: "/avatar",
    version: "1.1.0",
    type: "new",
    text: "Avatar shows an image, initials or an icon, falls back when the image fails and takes a badge; AvatarGroup overlaps avatars and counts the rest with a \"+N\" avatar.",
    issue: 422,
  },
  {
    path: "/progress-spinner",
    version: "1.1.0",
    type: "new",
    text: "An indeterminate loading spinner, sized and colored through custom properties, slower and steady under reduced motion.",
    issue: 421,
  },
  {
    path: "/message",
    version: "1.1.0",
    type: "new",
    text: "An inline message in every severity of Toast, closable or closing on its own after `life`, announced to screen readers.",
    issue: 420,
  },
  // 1.0.0
  {
    path: "/mobile",
    version: "1.0.0",
    type: "breaking",
    text: "`deviceMode` defaults to `auto`: phones and touch-only devices get the mobile presentation without configuration; `setupConfig({ deviceMode: \"desktop\" })` keeps the desktop one.",
    issue: 385,
  },
  // 0.13.0
  {
    path: "/password",
    version: "0.13.0",
    type: "new",
    text: "A masked input with a show/hide button and a strength meter, form-associated like the other inputs.",
    issue: 391,
  },
  {
    path: "/tailwind",
    version: "0.13.0",
    type: "new",
    text: "The Tailwind CSS v4 theme bridge and v3 plugin, the `any-*` utilities and the `part-*` variants for Pass Through classes.",
    issue: 389,
  },
  {
    path: "/css-frameworks",
    version: "0.13.0",
    type: "new",
    text: "Theme bridges that make the components follow Bootstrap 5.3 and Bulma 1.x, dark mode included.",
    issue: 390,
  },
  {
    path: "/migration",
    version: "0.13.0",
    type: "new",
    text: "A guide from 0.x to 1.0: every renamed event, CSS part, prop and method, the shadow DOM inputs and the new `deviceMode` default.",
    issue: 384,
  },
  {
    path: "/theming",
    version: "0.13.0",
    type: "updated",
    text: "Public seed tokens (`--any-primary-*`, `--any-surface-*`, `--any-radius`, …) that every theme sets and the component tokens derive from.",
    issue: 388,
  },
  {
    path: "/pass-through",
    version: "0.13.0",
    type: "updated",
    text: "The component styles are in the `anywhere-ui` cascade layer, so a Pass Through class wins over the component's look whatever its specificity.",
    issue: 389,
  },
  {
    path: "/input-text",
    version: "0.13.0",
    type: "updated",
    text: "The input is in the shadow DOM: style it through the `input` and `wrapper` parts. A `<label for>` and constraint validation keep working.",
    issue: 340,
  },
  {
    path: "/input-number",
    version: "0.13.0",
    type: "updated",
    text: "The input is in the shadow DOM: style it through the forwarded `input` and `wrapper` parts. The form gets the number, not the formatted text.",
    issue: 340,
  },
  {
    path: "/textarea",
    version: "0.13.0",
    type: "updated",
    text: "The textarea is in the shadow DOM: style it through the `textarea` and `wrapper` parts. A `<label for>` and constraint validation keep working.",
    issue: 340,
  },
  {
    path: "/date-picker",
    version: "0.13.0",
    type: "updated",
    text: "Form-associated: a form submits the date as `YYYY-MM-DD` (a range as `start,end`) under `name`.",
    issue: 395,
  },
  {
    path: "/listbox",
    version: "0.13.0",
    type: "updated",
    text: "`required`, `invalid` and `helperText` like the other form controls.",
    issue: 395,
  },
  {
    path: "/radio-button",
    version: "0.13.0",
    type: "updated",
    text: "RadioGroup takes `disabled`, `required`, `invalid` and `helperText` for all its radios; RadioButton gets `readonly`.",
    issue: 395,
  },
];

/** Component folders whose showcase route is not `/<folder>`. */
const ROUTES = { "input-textarea": "/textarea" };
export const componentRoute = (name) => ROUTES[name] ?? `/${name}`;

// the kinds of rename as the page lists name them
const DEPRECATED_KINDS = [
  { id: "events", one: "An event", many: "events", label: "Events" },
  { id: "parts", one: "A CSS part", many: "CSS parts", label: "CSS parts" },
  { id: "members", one: "A prop or method", many: "props and methods", label: "Props and methods" },
];

/** One entry per set, kind and component; `anchor` is the section of the migration guide that lists it. */
const setEntries = (sets, entry) =>
  sets.flatMap((set) =>
    DEPRECATED_KINDS.flatMap((kind) =>
      Object.entries(setRenames(set, kind.id)).map(([component, renames]) => {
        const count = Object.keys(renames).length;
        return {
          path: componentRoute(component),
          kind: kind.label,
          anchor: setAnchor(set, kind.id),
          names: Object.entries(renames).map(([from, to]) => ({ from, to })),
          ...entry(set, kind, count),
        };
      })
    )
  );

/** The deprecated names of `sets` as entries, one per set, component and kind, with the renames in `names`. */
export const deprecationChanges = (sets = DEPRECATION_SETS) =>
  setEntries(sets, (set, { id, one, many }, count) => ({
    version: set.deprecatedIn,
    type: "deprecated",
    text: `${count === 1 ? `${one} was` : `${count} ${many} were`} renamed. The old ${
      count === 1 ? "name keeps" : "names keep"
    } working until ${set.removedIn}; use the new ${count === 1 ? "one" : "ones"}.`,
    issue: set.issues[id],
  }));

/**
 * Their removal in the next major: a breaking change per component and kind, with the same
 * renames. Only for a set that major has removed (`removalIssue`).
 */
export const removalChanges = (sets = DEPRECATION_SETS) =>
  setEntries(sets.filter(isRemoved), (set, { one, many }, count) => ({
    version: set.removedIn,
    type: "breaking",
    text: `The ${count === 1 ? `old name of ${one[0].toLowerCase()}${one.slice(1)} was` : `old names of ${count} ${many} were`} removed: use the new ${
      count === 1 ? "one (`npx @anywhere-ui/migrate` renames it)" : "ones (`npx @anywhere-ui/migrate` renames them)"
    }.`,
    issue: set.removalIssue,
  }));

export const DEPRECATION_CHANGES = deprecationChanges();
export const REMOVAL_CHANGES = removalChanges();

export const ALL_CHANGES = [...PAGE_CHANGES, ...DEPRECATION_CHANGES, ...REMOVAL_CHANGES];

/** "0.13.2" → "0.13.0": the release line a version belongs to. */
const releaseLine = (version) => version.split(".").slice(0, 2).concat("0").join(".");

/** a >= b, for "x.y.z" versions. */
const atLeast = (a, b) => compareVersions(a, b) <= 0;

/**
 * The changes to show: those of the release line of `released` and newer. Without a
 * released version (a page without the showcase footer) all of them.
 */
export const visibleChanges = (released, changes = ALL_CHANGES) =>
  released ? changes.filter((change) => atLeast(change.version, releaseLine(released))) : changes;

/** True when `version` is newer than the released one: the change is upcoming. */
export const isUpcoming = (version, released) => Boolean(released) && compareVersions(version, released) < 0;

/** The visible changes of a route, newest version first, in BADGE_PRIORITY order. */
export const changesFor = (path, released, changes = ALL_CHANGES) =>
  visibleChanges(released, changes)
    .filter((change) => change.path === path)
    .sort(
      (a, b) =>
        compareVersions(a.version, b.version) ||
        LIST_ORDER.indexOf(a.type) - LIST_ORDER.indexOf(b.type)
    );

/** The badge of a route: `{ type, label, version, upcoming }`, or null. */
export const badgeFor = (path, released, changes = ALL_CHANGES) => {
  const list = changesFor(path, released, changes);
  const type = BADGE_PRIORITY.find((candidate) => list.some((change) => change.type === candidate));
  if (!type) return null;
  const version = list.find((change) => change.type === type).version;
  return { type, label: CHANGE_TYPES[type].label, version, upcoming: isUpcoming(version, released) };
};

/** The released version the footer shows (packages/core/package.json), or "" outside the showcase. */
export const releasedVersion = () =>
  (typeof document !== "undefined" && document.getElementById("any-ui-version")?.textContent.trim()) || "";
