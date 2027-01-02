// Curated highlights for the showcase release notes (/release-notes).
// The versions and the complete list of features and fixes come from
// CHANGELOG.md (copied next to the showcase): a version without an entry here
// is still listed, with a generated title and summary. Only the story of a
// release lives here, newest first; `npm run audit:showcase` fails when the
// version in packages/core/package.json has no entry. Images are in
// assets/images/release-notes as `<image>-light.webp` and `<image>-dark.webp`;
// `media.type` "ssr", "forms" and "migrate" are drawn in HTML ("ssr" and "migrate" take an
// optional `caption` in place of the one written for the release that introduced them).

/** Sorts "x.y.z" versions newest first. */
export const compareVersions = (a, b) => {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);
  for (let index = 0; index < 3; index++) {
    if ((right[index] || 0) !== (left[index] || 0)) return (right[index] || 0) - (left[index] || 0);
  }
  return 0;
};

export const RELEASE_HIGHLIGHTS = [
  {
    version: "1.2.0",
    title: "Themes with character, and the layout containers",
    summary:
      "Four new themes change shape, density, type and elevation along with color, new seed tokens let any theme do the same, Card, Panel, Fieldset, Toolbar and Splitter give pages their structure, and form fields get floating labels and icons inside the box.",
    highlights: [
      {
        icon: "fa-solid:palette",
        title: "Haven, Ledger, Poster and Atelier",
        text: "Soft modern, compact corporate, bold editorial and elegant minimal, each in light and dark: new seed tokens for density, border widths, the field style, container corners, a heading font and three levels of elevation restyle every component, and the default themes keep their look.",
        link: { label: "Theming", href: "theming#theme-gallery" },
        media: { type: "image", image: "themes", alt: "The same card, form and buttons in the Haven, Ledger, Poster and Atelier themes" },
      },
      {
        icon: "fa-solid:id-card",
        title: "Card",
        text: "A content container with media, a title and a subtitle from props or slots, the content and a footer for actions.",
        link: { label: "Card", href: "card" },
      },
      {
        icon: "fa-solid:window-maximize",
        title: "Panel and Fieldset",
        text: "Containers with a header or a legend that collapse and expand their content with an animated height and the keyboard and ARIA of Accordion.",
        link: { label: "Panel", href: "panel" },
      },
      {
        icon: "fa-solid:tools",
        title: "Toolbar",
        text: "Actions in start, center and end groups with role=\"toolbar\": the arrow keys move between its controls, and a narrow screen wraps or scrolls it instead of widening the page.",
        link: { label: "Toolbar", href: "toolbar" },
      },
      {
        icon: "fa-solid:columns",
        title: "Splitter",
        text: "Resizable panels, side by side or one below the other: gutters for the pointer, touch and the arrow keys, minimum sizes, nesting and sizes that survive a reload.",
        link: { label: "Splitter", href: "splitter" },
      },
      {
        icon: "fa-solid:i-cursor",
        title: "Labels and icons in every field",
        text: "The label floats over, on or in the box of all nine form fields, and two slots put an icon, a unit or a button inside it, with the same markup on the server, for autofill and in every theme.",
        link: { label: "InputText", href: "input-text#float-label" },
      },
    ],
  },
  {
    version: "1.1.0",
    title: "TreeTable, new form controls and server-rendered data",
    summary:
      "TreeTable brings hierarchical rows to the data components, InputMask, InputOtp and Rating join the form controls, Message, ProgressSpinner, Avatar and Divider fill in the everyday building blocks, and the server now renders the data of options, menus, trees and tables.",
    highlights: [
      {
        icon: "fa-solid:sitemap",
        title: "TreeTable",
        text: "Hierarchical rows in columns: lazy children, single, multiple and checkbox selection with a partial state, sorting and filtering that keep the hierarchy, and the keyboard of a treegrid, with touch-sized rows in mobile mode.",
        link: { label: "TreeTable", href: "tree-table" },
        media: { type: "image", image: "tree-table", alt: "TreeTable with expanded folders and two files checked, their parents in the partial state" },
      },
      {
        icon: "fa-solid:keyboard",
        title: "InputMask, InputOtp and Rating",
        text: "A field in a fixed format such as a phone number, a one-time code that takes a paste or the code from a text message, and a star rating: all three are form-associated and report `required` to the form.",
        link: { label: "InputMask", href: "input-mask" },
        media: { type: "image", image: "form-inputs", alt: "A phone number in InputMask, four digits typed into InputOtp and four of five Rating stars" },
      },
      {
        icon: "fa-solid:comment-alt",
        title: "Message, ProgressSpinner, Avatar and Divider",
        text: "Inline messages in every severity, an indeterminate spinner, avatars with images, initials or icons that overlap in a group, and separators with content.",
        link: { label: "Message", href: "message" },
        media: { type: "image", image: "display", alt: "Success and info messages, a divider labelled Team, an avatar group with a +2 avatar and a spinner" },
      },
      {
        icon: "fa-solid:server",
        title: "The server renders the data too",
        text: "`options`, `items`, `nodes` and the rows and columns of DataTable and TreeTable take JSON in their attribute, so the server draws them; the Next.js, Nuxt, Angular and SvelteKit integrations write it for you.",
        link: { label: "Get Started", href: "setup" },
        media: { type: "ssr", caption: "Options, menus, trees and table rows rendered on the server and picked up while the page hydrates." },
      },
      {
        icon: "fa-solid:bell",
        title: "The next release, always visible",
        text: "The changelog and these release notes list what is coming in the next version as its issues close, and false boolean attributes such as `cancel=\"false\"` now turn a default-true option off on form controls.",
        link: { label: "Release notes", href: "release-notes" },
      },
    ],
  },
  {
    version: "1.0.1",
    title: "The 1.0 release, republished",
    summary:
      "The same code as 1.0.0, published again: `@anywhere-ui/core` 1.0.0 failed to reach npm, so the 1.0 packages could not be installed. Install 1.0.1; the release notes of 1.0 are below.",
  },
  {
    version: "1.0.0",
    title: "A stable API",
    summary:
      "The API is frozen and follows semantic versioning from here on: the names 0.13 deprecated are gone, phones get the mobile presentation without any setup, and a codemod takes an app from 0.12 or 0.13 to 1.0 in one command.",
    highlights: [
      {
        icon: "fa-solid:shield-alt",
        title: "Semantic versioning",
        text: "Tags, props and their defaults, events, methods, slots, CSS parts, Pass Through sections, tokens and the package exports are public API: a minor release only adds and deprecates, and only a major release removes or renames.",
        link: { label: "Documentation", href: "documentation" },
      },
      {
        icon: "fa-solid:magic",
        title: "The old names are gone",
        text: "1.0 removes the event names, CSS part aliases, props, methods and theme channels 0.13 deprecated. `npx @anywhere-ui/migrate` and `ng update @anywhere-ui/angular` rewrite them, from 0.12 or 0.13.",
        link: { label: "Migrating to 1.0", href: "migration" },
        media: { type: "migrate", caption: "Renamed in 0.13, removed in 1.0: the codemod moves an app from either in one step." },
      },
      {
        icon: "fa-solid:mobile-alt",
        title: "Mobile by default",
        text: "`deviceMode` defaults to `auto`: phones, touch tablets and windows up to 768px get bottom sheets, action sheets and touch-sized controls on their own. Set `deviceMode: \"desktop\"` to keep the desktop presentation.",
        link: { label: "Mobile Mode", href: "mobile" },
        media: { type: "image", image: "mobile-sheets", alt: "Phones showing DataTable stacked cards and a ContextMenu action sheet" },
      },
      {
        icon: "fa-solid:server",
        title: "Server rendering that follows the device",
        text: "The server renders the desktop presentation, and on a phone every component switches to the mobile one while it hydrates, in Next.js, Nuxt, Angular SSR and SvelteKit.",
        link: { label: "Get Started", href: "setup" },
        media: { type: "ssr", caption: "Rendered for the desktop, switched to the mobile presentation while it hydrates on a phone." },
      },
    ],
  },
  {
    version: "0.13.0",
    title: "The 1.0 release candidate",
    summary:
      "One naming convention across every component, with the old names still working until 1.0, a guide and a codemod to move to the new ones, and first-class Tailwind CSS, Bootstrap and Bulma support.",
    highlights: [
      {
        icon: "fa-solid:magic",
        title: "Move to the 1.0 names in one command",
        text: "Events are named `<prop>Change` and `aOn<Action>`, surfaces have `open()` and `close()`, CSS parts follow the Pass Through sections. `npx @anywhere-ui/migrate` rewrites the old names in HTML, React, Vue, Angular, Svelte and CSS files, and `ng update @anywhere-ui/angular` runs it for you.",
        link: { label: "Migrating to 1.0", href: "migration" },
        media: { type: "migrate" },
      },
      {
        icon: "fa-brands:css3-alt",
        title: "Tailwind CSS, Bootstrap and Bulma",
        text: "Public seed tokens and cascade layers let a CSS framework theme every component: a Tailwind v4 bridge and v3 plugin with `part-*` variants, and Bootstrap 5.3 and Bulma 1.x bridges that follow their dark mode.",
        link: { label: "Tailwind CSS", href: "tailwind" },
        media: { type: "image", image: "css-frameworks", alt: "A Bootstrap page with AnywhereUI components next to the native Bootstrap controls" },
      },
      {
        icon: "fa-solid:key",
        title: "Password",
        text: "A password field with a strength meter, a show/hide toggle, locale texts and native form submission, in the shared input skin.",
        link: { label: "Password", href: "password" },
        media: { type: "image", image: "password", alt: "Password with its strength meter open" },
      },
      {
        icon: "fa-solid:clone",
        title: "Inputs in Shadow DOM",
        text: "InputText, InputNumber and InputTextarea render their field in a shadow root, hand its validation to the form and hydrate with slotted children in every framework; DatePicker is form-associated too.",
        link: { label: "InputText", href: "input-text" },
      },
      {
        icon: "fa-solid:bell",
        title: "What changed, on every page",
        text: "The sidebar and the component cards mark what is new, updated or breaking, and each page lists its changes and deprecations with a link to the migration steps.",
        link: { label: "Components", href: "components" },
      },
    ],
  },
  {
    version: "0.12.0",
    title: "Mobile everywhere, rendered on the server",
    summary:
      "The mobile rollout is complete: every component has a touch presentation. All four bindings render on the server, and form controls submit like native inputs.",
    highlights: [
      {
        icon: "fa-solid:mobile-alt",
        title: "Every component speaks mobile",
        text: "Menus, ContextMenu and Menubar open as action sheets; DataTable becomes stacked cards with sort, filters and the column chooser in bottom sheets; Tree, TabView, Accordion, Toast and the rest follow the same touch tokens, safe areas and sheets.",
        link: { label: "Mobile Mode", href: "mobile" },
        media: { type: "image", image: "mobile-sheets", alt: "Phones showing DataTable stacked cards and a ContextMenu action sheet" },
      },
      {
        icon: "fa-solid:server",
        title: "Server-side rendering in every framework",
        text: "Next.js, Nuxt, Angular SSR and SvelteKit send the components as Declarative Shadow DOM with their styles, so the page looks right before any JavaScript runs, and hydrate without mismatches.",
        link: { label: "Get Started", href: "setup" },
        media: { type: "ssr" },
      },
      {
        icon: "fa-solid:tags",
        title: "AutoComplete with chips",
        text: "multiple turns the chosen options into removable chips with full keyboard support, a dropdown button lists the suggestions without typing, and the mobile full-screen search keeps the chips above the list.",
        link: { label: "AutoComplete", href: "autocomplete" },
        media: { type: "image", image: "autocomplete-chips", alt: "AutoComplete with chips and the suggestion list open" },
      },
      {
        icon: "fa-solid:clipboard-check",
        title: "Forms that just submit",
        text: "Inputs, selects, switches and pickers are form-associated custom elements: a plain <form> and new FormData() see their values, disabled controls are left out.",
        link: { label: "Documentation", href: "documentation" },
        media: { type: "forms" },
      },
      {
        icon: "fa-brands:react",
        title: "Current output targets, React 19 without wrappers",
        text: "Stencil output targets and the frameworks are up to date, and React 19 apps can use the any-* tags directly with typed JSX.",
      },
      {
        icon: "fa-solid:stopwatch",
        title: "Timing bugs caught before main",
        text: "Pull requests repeat the e2e tests they touch and run them with slowed animation frames, which exposed and fixed a series of focus and overlay races.",
      },
    ],
  },
  {
    version: "0.11.0",
    title: "Mobile mode for form controls",
    summary:
      "Checkboxes, switches, sliders and pickers get their touch presentation, the sheets learn to resize, and Angular goes standalone.",
    highlights: [
      {
        icon: "fa-solid:calendar-alt",
        title: "Bottom sheets for pickers",
        text: "DatePicker, Listbox and MultiSelect open as bottom sheets you can drag between the content and the full height; AutoComplete searches full screen.",
        link: { label: "DatePicker", href: "date-picker" },
        media: { type: "image", image: "datepicker-sheet", alt: "DatePicker in a mobile bottom sheet" },
      },
      {
        icon: "fa-brands:angular",
        title: "Standalone Angular",
        text: "Standalone wrappers, provideAnywhereUI(), zoneless apps and Signal Forms.",
      },
    ],
  },
  {
    version: "0.10.0",
    title: "DataTable grows up, mobile mode begins",
    summary:
      "Lazy data, editing, virtual scrolling and pinned columns for DataTable, plus the foundation of the mobile mode.",
    highlights: [
      {
        icon: "fa-solid:table",
        title: "A complete DataTable",
        text: "Lazy and controlled data, multi-sort, range filters, selection, grouping, row reorder, column resize and pinning, inline editing, virtual scrolling and CSV export.",
        link: { label: "DataTable", href: "data-table" },
        media: { type: "image", image: "datatable", alt: "DataTable with sorting, filters and selection" },
      },
      {
        icon: "fa-solid:mobile-alt",
        title: "The mobile foundation",
        text: "deviceMode (auto, mobile, desktop), touch tokens, bottom sheets and the device preview in the showcase.",
      },
    ],
  },
  {
    version: "0.9.0",
    title: "New form controls",
    summary: "AutoComplete, SelectButton, ToggleButton, Slider, Tag and Chip, with validation states across every input.",
    highlights: [
      {
        icon: "fa-solid:sliders-h",
        title: "More ways to pick a value",
        text: "AutoComplete, SelectButton, ToggleButton and Slider, plus Tag and Chip for statuses and selections, and helper and error text on every input.",
        link: { label: "Components", href: "components" },
        media: { type: "image", image: "form-controls", alt: "SelectButton, Slider, Tags and Chips" },
      },
    ],
  },
  {
    version: "0.8.0",
    title: "Data and structure",
    summary: "Paginator, DataTable, DatePicker, Tree, Accordion, ConfirmDialog, Skeleton and ProgressBar.",
    highlights: [
      {
        icon: "fa-solid:sitemap",
        title: "Trees, tables and dates",
        text: "The first DataTable and DatePicker, a Tree, Accordion panels and loading states with Skeleton and ProgressBar.",
        link: { label: "Tree", href: "tree" },
        media: { type: "image", image: "tree-accordion", alt: "Tree and Accordion" },
      },
    ],
  },
  {
    version: "0.7.0",
    title: "Overlays and navigation",
    summary: "A shared overlay engine with Dialog, Drawer, Tooltip, Popover, menus and Toast.",
    highlights: [
      {
        icon: "fa-solid:layer-group",
        title: "One overlay engine",
        text: "Positioning, flipping, focus and Escape handling shared by Dialog, Drawer, Tooltip, Popover, Menu, Menubar, Breadcrumb, ContextMenu and Toast.",
        link: { label: "Dialog", href: "dialog" },
        media: { type: "image", image: "overlays", alt: "A Dialog and a Menu" },
      },
    ],
  },
  {
    version: "0.6.0",
    title: "Svelte and the examples playground",
    summary: "Svelte on the showcase, every prop and event in the examples, and automated interaction checks.",
  },
  {
    version: "0.5.0",
    title: "Pass Through and unstyled mode",
    summary: "Style every section of every component with the pt API, or start from a blank unstyled component.",
  },
  {
    version: "0.4.0",
    title: "MultiSelect",
    summary: "MultiSelect, with filtering and multiple selection in Listbox.",
  },
];
