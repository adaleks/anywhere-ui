<h1 align="center">AnywhereUI</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@anywhere-ui/core"><img alt="npm" src="https://img.shields.io/npm/v/@anywhere-ui/core.svg"></a>
  <a href="https://adaleks.github.io/anywhere-ui-showcase-production/"><img alt="Documentation" src="https://img.shields.io/badge/documentation-yes-brightgreen.svg"></a>
  <a href="https://github.com/adaleks/anywhere-ui/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/adaleks/anywhere-ui/actions/workflows/test.yml/badge.svg"></a>
  <a href="https://github.com/adaleks/anywhere-ui/blob/main/LICENSE"><img alt="License" src="https://img.shields.io/npm/l/@anywhere-ui/core"></a>
</p>

> AnywhereUI is a set of rich, framework-agnostic Web Components built with [Stencil](https://stenciljs.com/).

## Documentation

- [Component showcase and API docs](https://adaleks.github.io/anywhere-ui-showcase-production/)
- [Interactive examples](https://adaleks.github.io/anywhere-ui-examples-production/)
- [Pass Through and unstyled mode](https://adaleks.github.io/anywhere-ui-showcase-production/pass-through)
- [Migrating to 1.0](https://adaleks.github.io/anywhere-ui-showcase-production/migration)

## Install

```sh
npm install @anywhere-ui/core
```

## Features

- Small, lazily loaded Web Components with no framework runtime
- 51 production components: forms, AutoComplete, Password, InputMask, InputOtp, Rating, SelectButton, ToggleButton, Slider, Tag, Chip, Avatar, Divider, Card, Panel, Fieldset, Toolbar, Splitter, ProgressSpinner, DatePicker, DataTable, TreeTable, Tree, Accordion, TabView, overlays, navigation, Message and Toast
- Mobile mode for every component: bottom and action sheets, stacked DataTable cards, full-screen search,
  touch targets and safe areas
- Server-side rendering with Declarative Shadow DOM (`@anywhere-ui/core/hydrate`)
- Form-associated controls that submit with `FormData`
- Shared overlay engine with automatic positioning, flip and open/close animations
- Controlled overlays with `visible` state (`visibleChange`) plus `open()` and `close()` methods
- Inputs themed through `--inputBgColor`, `--inputBorder`, `--inputPadding`, `--inputFocusBorderColor` and `--inputIconColor`
- Accessible overlays with focus handling, Escape dismissal and scroll locking
- Theming through CSS variables
- Light and dark themes, RTL and reduced-motion support
- Pass Through (`pt`) and fully unstyled modes
- Bindings for Angular, React, Vue and Svelte

## Usage

Load the compiled bundle from a CDN:

```html
<html>
  <head>
    <script type="module" src="https://unpkg.com/@anywhere-ui/core@latest/dist/anywhere-ui/anywhere-ui.esm.js"></script>
    <link
      href="https://unpkg.com/@anywhere-ui/core@latest/dist/anywhere-ui/anywhere-ui.css"
      rel="stylesheet"
    />
  </head>
  <body>
    <any-button label="Hello"></any-button>
  </body>
</html>
```

The library targets browsers with native ES modules and custom elements; there is no ES5 build.
The classic `<script src=".../dist/anywhere-ui/anywhere-ui.js">` tag keeps working: it loads the
module build for you.

Or register the custom elements through the loader:

```html
<script type="module">
  import { defineCustomElements } from "https://unpkg.com/@anywhere-ui/core@latest/loader";

  defineCustomElements();
</script>
```

With a bundler:

```ts
import { defineCustomElements } from "@anywhere-ui/core/loader";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";

defineCustomElements();
```

## Overlays

Dropdown, MultiSelect and DatePicker use the shared `any-overlay` component for positioning,
width, outside clicks, Escape handling and animation. Popovers, tooltips, dialogs, drawers and
overlays use the common overlay foundation.

`showAnimation` and `hideAnimation` accept any of:

| Animation     | Values                                                        |
| ------------- | ------------------------------------------------------------- |
| Fade / scale  | `fadeScaleIn`, `fadeScaleOut` (default)                       |
| Fade          | `fadeIn`, `fadeOut`                                           |
| Grow          | `growDown`, `growUp`                                          |
| Rotate        | `rotateYDown`, `rotateYUp`                                    |
| Slide + fade  | `slideDownFadeIn`, `slideDownFadeOut`, `slideUpFadeIn`, `slideUpFadeOut` |

```html
<any-dropdown
  show-animation="slideDownFadeIn"
  hide-animation="slideDownFadeOut"
></any-dropdown>
```

### Controlled overlays

Dropdown and MultiSelect expose a controlled `visible` property (with `visibleChange`) and `open()` / `close()` methods:

```html
<any-dropdown id="framework" placeholder="Select a framework"></any-dropdown>

<script>
  const dropdown = document.querySelector("#framework");
  await dropdown.open();
  await dropdown.close();
</script>
```

DatePicker uses `visible` and emits `visibleChange`:

```html
<any-date-picker selection-mode="range"></any-date-picker>

<script>
  const picker = document.querySelector("any-date-picker");
  picker.addEventListener("visibleChange", (event) => {
    console.log("calendar open:", event.detail);
  });
</script>
```

DatePicker supports single and range selection, min/max dates, disabled dates, locale and
first-day-of-week settings.
The time lists of DatePicker and the rows-per-page list of Paginator are `any-dropdown`s, so they
follow the theme; `::part(timeSelect)` and `::part(rowsPerPageDropdown)` style their boxes.

### Listbox keyboard and ARIA

`any-listbox` follows the WAI-ARIA listbox pattern: the list is one tab stop (`role="listbox"`,
`aria-multiselectable` for a multiple selection, named by `aria-label`) and points at the active
option through `aria-activedescendant`.

| Key                  | Action                                                                 |
| -------------------- | ---------------------------------------------------------------------- |
| Arrow Down / Up      | Next / previous option; disabled options are skipped                    |
| Home / End           | First / last option                                                     |
| Printable characters | The next option whose label starts with the typed text (type-ahead)     |
| Space / Enter        | Select the active option, or toggle it in a multiple selection          |
| Arrow Down / Up in the filter | Move into the list                                             |

Dropdown and MultiSelect render their options with it. A closed Dropdown still picks options with
the arrows, Home, End and typed text; MultiSelect opens with Arrow Down, Space or Enter and moves the focus into its filter or
list. Escape or Alt+Arrow Up closes either panel and returns the focus to the field; Enter or Space
in a Dropdown list selects and closes. The active option carries the `any-listbox-item-focus` class
and the `focused` state in the item's Pass Through context, so `unstyled` themes can draw it.

## Forms

The form controls (InputText, InputNumber, InputTextarea, Password, InputMask, InputOtp, Rating, Checkbox, InputSwitch, ToggleButton,
RadioGroup, Slider, SelectButton, Dropdown, MultiSelect, Listbox, AutoComplete, DatePicker) are
form-associated custom elements: inside a `<form>` they submit their value under their `name`, like
native inputs, and appear in `new FormData(form)`. A disabled control, or one in a disabled
`<fieldset>`, is left out. The value reaches the form through `ElementInternals`, so the components
add nothing to their light DOM.

- InputText, InputNumber and InputTextarea keep their native field in their shadow root. A
  `required` empty field still keeps the form from submitting (`form.checkValidity()`, `:invalid` on
  the host), and the browser points its message at the field. InputNumber submits the number
  (`1234.5`), not the formatted text (`€1,234.50`).
- A `<label>` outside the component points to the host's `id` (`<label for="email">` with
  `<any-input-text id="email">`), or wraps the host: clicking it focuses the field, which takes the
  label's text as its accessible name. `inputId` is the id of the field inside the shadow root, which
  only the component's own `label` points to.

- DatePicker submits the formats of the native date inputs: `YYYY-MM-DD`, `YYYY-MM-DDTHH:mm` with
  `showTime`, `HH:mm` with `timeOnly`, `YYYY-MM` in the `month` view and `YYYY` in the `year` view;
  a range sends its start and end joined with a comma (`2024-06-01,2024-06-07`).
- RadioGroup is the form control of its radio buttons: its `name` is submitted, and its `disabled`,
  `readonly`, `required`, `invalid` and `helperText` apply to the whole group.
- Every form control has `required`, `invalid` and `helperText`: `invalid` sets `aria-invalid`, the
  helper text is linked with `aria-describedby` (RadioGroup, whose `role="radiogroup"` is its host,
  gives it as `aria-description`) and turns the `--any-error` color while `invalid`.

### Labels and icons in the field

InputText, InputNumber, InputTextarea, Password, InputMask, AutoComplete, DatePicker, Dropdown and
MultiSelect share these:

- `label` names the field. It stands above the box (before it in InputText and InputNumber), or floats with `floatLabel`: it rests in the
  empty field and moves `over` the box (also `true`), `on` its border or `in` a taller box on focus,
  with a value and for the browser's autofill. Leave about 1.25rem above a field whose label goes
  over the box. A placeholder shows only while the label is out of its way.
- `floatLabelAnimation` sets how the label moves: `slide` (the default), `fade` or `none`. Tune it
  with `--anyFieldLabelDuration` (default `0.2s`) and `--anyFieldLabelEasing`, on one field or on
  `:root`. With `prefers-reduced-motion` the label fades instead of sliding.
- The `fieldStart` and `fieldEnd` slots put an icon, a short text or a button inside the box
  (InputTextarea has none). Each takes 2.5rem (a touch target in mobile mode); set
  `--anyFieldStartWidth` or `--anyFieldEndWidth` for wider content. InputText's `iconLeft`,
  `iconRight`, `start` and `end` stay beside the box.

```html
<any-input-text label="City" float-label="on">
  <i slot="fieldStart" class="iconify" data-icon="fa-solid:map-marker-alt" aria-hidden="true"></i>
</any-input-text>
<any-dropdown label="Country" float-label="in"></any-dropdown>
```

Style them through the parts `label` (`fieldLabel` in Dropdown and MultiSelect), `fieldStart` and
`fieldEnd`, or the Pass Through sections with the same names.

### Form data

```html
<form id="profile">
  <any-checkbox name="newsletter" value="yes" label="Newsletter"></any-checkbox>
  <any-slider name="volume" value="40"></any-slider>
</form>
<script>
  const data = new FormData(document.getElementById("profile"));
  console.log(data.get("newsletter"), data.get("volume")); // "" (unchecked), "40"
</script>
```

## Events

Every event is a `CustomEvent` that bubbles and is `composed`, so it reaches the page from inside
any shadow root, and its `detail` has an exported type (`DataTableRowEvent`, `SliderChangeEvent`, …).
The names follow one convention:

- `<prop>Change` when a two-way state changed: `valueChange`, `visibleChange`, `pageChange`,
  `sortChange`, `filterChange`, `rowSelectionChange`, …;
- `aOn<Action>` for everything else: `aOnFocus`, `aOnRowClick`, `aOnNodeToggle`, `aOnLazyLoad`, ….

```js
const table = document.querySelector("any-data-table");
table.addEventListener("aOnRowClick", (event) => console.log(event.detail.row));
```

A component reports only its own events: the Paginator inside a DataTable or the Dropdown inside a
Paginator keep theirs inside the component, so a listener on the page hears one `pageChange`, from
the DataTable.

0.13.0 renamed the events that did not follow the convention and emitted the old names too, after
the new ones; 1.0.0 removed the old names, so a listener of one never runs.

| Component | Old name (removed in 1.0) | New name |
| --------- | ------------------------- | -------- |
| ConfirmDialog | `accept`, `reject` | `aOnAccept`, `aOnReject` |
| DataTable | `lazyLoad`, `stateRestore` | `aOnLazyLoad`, `aOnStateRestore` |
| DataTable | `rowClick`, `rowDblClick`, `rowContextMenu` | `aOnRowClick`, `aOnRowDblClick`, `aOnRowContextMenu` |
| DataTable | `rowToggle`, `rowGroupToggle`, `rowReorder` | `aOnRowToggle`, `aOnRowGroupToggle`, `aOnRowReorder` |
| DataTable | `columnResize`, `columnReorder` | `aOnColumnResize`, `aOnColumnReorder` |
| DataTable | `editInit`, `editComplete`, `editCancel` | `aOnEditInit`, `aOnEditComplete`, `aOnEditCancel` |
| Slider | `slideEnd` | `aOnSlideEnd` |
| Tree | `nodeExpand`, `nodeSelect` | `aOnNodeToggle`, `aOnNodeSelect` |
| VirtualScroller | `clusterChanged`, `clusterWillChange`, `scrollingProgress` | `aOnClusterChange`, `aOnClusterWillChange`, `aOnScrollProgress` |

In the framework bindings the new names follow the usual pattern (`onAOnRowClick` in React and
Svelte, `@a-on-row-click` in Vue templates, `(aOnRowClick)` in Angular).

## Props and methods

The members follow the same names in every component:

- a surface opens and closes with `open()` and `close()` (Dialog, Drawer, Popover, DatePicker,
  Dropdown, MultiSelect, Tooltip; the first four also `toggle()`), and its state is `visible` with
  `visibleChange` (all of them but Tooltip, which follows the hover and the focus);
- `setFocus()` moves the focus into the component;
- `getNativeElement()` returns the native element inside it (`<button>`, `<input>`, `<textarea>`);
- `anyStyle`, `styleClass`, `pt`, `unstyled`, `externalStyles` and `deviceMode` exist on every
  component. VirtualScroller renders without a shadow root (it builds its rows around the item
  template you pass), so the page's CSS reaches it and it has no `externalStyles`.

0.13.0 renamed the members that did not and kept the old names as aliases; 1.0.0 removed them.

| Component | Old name (removed in 1.0) | New name |
| --------- | ------------------------- | -------- |
| DatePicker, Tooltip | `show()`, `hide()` | `open()`, `close()` |
| Popover | `show()` | `open()` |
| Dropdown, MultiSelect | `isOpened` | `visible` (new `visibleChange` event) |
| Checkbox, Listbox, Menu | `inputFocus()`, `setListFocus()`, `focusFirst()` | `setFocus()` |
| Button, InputText, InputTextarea | `getButtonRef()`, `getInputRef()`, `getInputElement()` | `getNativeElement()` |
| InputSwitch | `ariaLabeledBy` | `ariaLabelledBy` |
| InputText, InputNumber | `anyAriaRequired` | `required` (it sets `aria-required` too) |
| VirtualScroller | `noDataText` | `emptyMessage` |

`toast.show()` keeps its name: it adds a message, it does not open a surface.

## Global configuration

Use `setupConfig` before rendering to configure ripple effects, global unstyled mode and global
Pass Through options:

```ts
import { setupConfig } from "@anywhere-ui/core";

setupConfig({
  rippleEffect: true,
  unstyled: false,
  // pt: global Pass Through options keyed by component and section,
});
```

`translations` replaces the built-in English texts; a component prop of the same text still wins:

```ts
setupConfig({
  translations: {
    emptyMessage: "Nema rezultata", // Listbox, Dropdown, MultiSelect
    choose: "Izaberite", // MultiSelect placeholder
    // Password: the strength texts and the show/hide button's accessible label
    passwordPrompt: "Unesite lozinku",
    weak: "Slaba",
    medium: "Srednja",
    strong: "Jaka",
    showPassword: "Prikaži lozinku",
    close: "Zatvori", // Message: the close button's accessible label
    loading: "Učitavanje", // ProgressSpinner: the spinner's accessible label
    moreItems: "još {0}", // AvatarGroup: the "+N" avatar's accessible label
    otpCharacter: "Znak {0} od {1}", // InputOtp: a cell's accessible label
    ratingStar: "{0} od {1} zvezdica", // Rating: a star's accessible label
    toggle: "Prikaži ili sakrij sadržaj", // Panel: the toggle button's label without a title
    resizePanel: "Promeni veličinu panela {0}", // Splitter: a gutter's accessible label
  },
});
```

`setupConfig`, `setDeviceMode` and `toast` behave the same whether they come from
`@anywhere-ui/core` or from a framework binding (`@anywhere-ui/angular` re-exports them): the
configuration, the device mode and the toast store are shared by every AnywhereUI build loaded on the
page, including the `dist/components` build the React, Angular and Svelte bindings use.

`toast.show(message)` renders the message in every `<any-toast>` on the page that has no `group`; a
second renderer (a different position, a mobile presentation) gets a `group`, and messages shown with
`toast.show({ group, … })` or through that element's `show()` go only to it.

## Mobile mode

Every component renders a desktop or a touch presentation, chosen by `deviceMode`:

- `auto` (the default since 1.0.0) is mobile up to `mobileBreakpoint` (768px) and on touch-only devices,
  and follows resizes live;
- `desktop` and `mobile` force one presentation: `setupConfig({ deviceMode: "desktop" })` keeps an app
  on the desktop presentation on phones too.

```ts
import { setupConfig, setDeviceMode, setMobileBreakpoint } from "@anywhere-ui/core";

setupConfig({ deviceMode: "auto", mobileBreakpoint: 768 });
setDeviceMode("mobile"); // at runtime
setMobileBreakpoint(1024);
```

A component's own `device-mode` attribute wins over the global value, and components inside it (a dialog's
buttons and inputs) inherit it. The resolved mode is exposed as `data-any-device-mode` on `<html>` and on each
host, and as `state.deviceMode` in Pass Through. In mobile mode anchored panels become bottom sheets (drag to
resize, swipe, Escape and the backdrop dismiss, focus trap and scroll lock), menus become action sheets and
DataTable becomes stacked cards (`mobileLayout="scroll"` keeps the table). The sheets have their own Pass
Through sections, sizes come from the mobile tokens and `unstyled` drops the mobile styles too. The
[Mobile Mode guide](https://adaleks.github.io/anywhere-ui-showcase-production/mobile) has a live device preview of every component.

## Theming

A theme is a small set of public **seed tokens**; every component token derives from them, so one
stylesheet restyles every component:

| Seed | What it is |
| ---- | ---------- |
| `--any-primary-50` … `--any-primary-950` | Primary palette (500 is the brand color, 600 hover, 700 active; the other steps derive from 500) |
| `--any-primary-contrast` | Text and icons on a primary background |
| `--any-surface-0` … `--any-surface-950` | Neutral scale from the page background to the strongest foreground |
| `--any-text`, `--any-text-emphasis`, `--any-text-muted` | Body, emphasized and secondary text |
| `--any-border`, `--any-content-bg` | Borders; cards, panels, overlays and menus |
| `--any-field-bg`, `--any-field-border` | Inputs, selects and pickers |
| `--any-highlight-bg`, `--any-highlight-text` | Selected options, rows, days and nodes |
| `--any-focus-color`, `--any-error` | Focus ring; invalid fields and error text |
| `--any-radius`, `--any-font-family` | Corner radius and font of every component |
| `--any-radius-lg`, `--any-field-radius` | Corners of containers (cards, panels, dialogs; twice `--any-radius`) and of fields (`--any-radius`) |
| `--any-density` | Spacing multiplier of fields, buttons, lists, menus, tables, trees and containers (`0.8` compact, `1`, `1.2` comfortable) |
| `--any-border-width`, `--any-field-border-width` | Borders of containers and fields; `0 0 1px` draws underlined fields |
| `--any-font-size`, `--any-font-family-heading`, `--any-font-weight-heading` | Base size of the components, and the font and weight of titles, legends and headers |
| `--any-shadow-1`, `--any-shadow-2`, `--any-shadow-3` | Elevation of raised surfaces, anchored overlays and modal surfaces (optional: without them each component keeps its own) |

```css
/* after the AnywhereUI stylesheet */
:root,
:root[data-theme] {
  --any-primary-500: #0f766e;
  --any-primary-600: #0d655e; /* hover (the named themes set their own) */
  --any-primary-700: #0a524c; /* active */
  --any-primary-contrast: #ffffff;
  --any-radius: 6px;
}
```

Set the seeds on `:root`: the derived tokens are computed there. The AnywhereUI stylesheet is in
the `anywhere-ui` [cascade layer](#cascade-layers), so these declarations win wherever they are
loaded. The older names (`--primaryColor`,
`--surface-border`, `--text-color`, …) keep working and read the seeds; the `--*RGBValue` and
`--primary-color-h/s/l` channels, deprecated in 0.13.0, were removed in 1.0.0 (use `color-mix()` on
the seed). See the
[Theming page](https://adaleks.github.io/anywhere-ui-showcase-production/theming) for the values of
every theme.

### Named themes

Load the AnywhereUI stylesheet and set `data-theme` on `<html>`:

| Theme | `data-theme` | Character |
| ----- | ------------ | --------- |
| Default violet | (none), `anywhere-default-dark-violet` | The default look |
| Purple | `anywhere-default-light-purple`, `anywhere-default-dark-purple` | |
| Bootstrap 4 | `bootstrap4-light-blue`, `bootstrap4-dark-blue`, `bootstrap4-light-purple`, `bootstrap4-dark-purple` | |
| Haven | `anywhere-haven-light`, `anywhere-haven-dark` | Soft modern: generous spacing, round corners, filled fields, soft elevation |
| Ledger | `anywhere-ledger-light`, `anywhere-ledger-dark` | Compact corporate: dense rows, 14px type, tight corners, quiet elevation |
| Poster | `anywhere-poster-light`, `anywhere-poster-dark` | Bold editorial: square corners, 2px rules, a display face for titles, hard offset shadows |
| Atelier | `anywhere-atelier-light`, `anywhere-atelier-dark` | Elegant minimal: airy spacing, underlined fields, serif titles, faint elevation |

Haven, Ledger, Poster and Atelier name their fonts (Inter, IBM Plex Sans, Archivo and Archivo
Black, Manrope and Fraunces) first in a stack that falls back to system fonts; load the web fonts
in your page to get them. Every theme meets 4.5:1 for text and 3:1 for field borders and the focus
ring. Their focus ring and selection derive from `--any-primary-500`, so a primary color you set on
`:root` reaches them too.

## Pass Through and unstyled

Every component supports `pt` overrides per section and an `unstyled` property. The same options can
be set globally through `setupConfig({ unstyled: true, pt: { ... } })`, or per element:

```html
<any-button id="save" unstyled label="Save"></any-button>

<script>
  const button = document.querySelector("#save");
  button.pt = { root: { class: "my-button" } };
</script>
```

See the [Pass Through documentation](https://adaleks.github.io/anywhere-ui-showcase-production/pass-through)
for the section list of each component.

The classes of `pt` are looked up in the component's shadow root, so their CSS has to be there:
pass it per element with `externalStyles`, or once for every component with `adoptStyles()`, which
also reaches the components already on the page:

```ts
import { adoptStyles } from "@anywhere-ui/core";

adoptStyles(".my-button { padding: 0.5rem 1rem; border-radius: 999px; }");
// or the stylesheets the page already loads (same-origin <link> or <style>)
adoptStyles(document.querySelector("#app-css"));
```

It takes CSS text, a `CSSStyleSheet` or a `<style>`/`<link>` element, leaves out a `base` cascade
layer (a CSS reset such as Tailwind's preflight would undo the components' own styles), and registers
the stylesheet's `@property` rules on the document, because browsers ignore them inside a shadow root.
A page that loads the components with a `<script>` tag calls `window.AnywhereUI.adoptStyles()`.

### Cascade layers

Since 0.13.0 every component's styles are in the `anywhere-ui` cascade layer, and the `unstyled`
reset in `anywhere-ui-unstyled` after it. A stylesheet you add (`externalStyles`, `adoptStyles()`)
is not layered, so a Pass Through class wins over the component's look whatever its specificity, and
`unstyled` always clears it. The hidden states of a component (a closed Dialog's mask, an element
with the `hidden` attribute) still win over a class that sets a `display`. In the page, the
AnywhereUI stylesheet (`anywhere-ui.css`) is in the same layer, so your own CSS overrides it; with
other layers, declare the order once:

```css
@layer theme, base, anywhere-ui, components, utilities;
```

### CSS parts

The shadow parts are named after the Pass Through sections, so `::part()` reaches the same elements
as `pt`. A part that only exists in a state is added next to the section's part, and a component
forwards the parts of the components it renders under their own names:

```css
any-button::part(root) { border-radius: 2rem; }
any-checkbox::part(boxChecked) { background: var(--any-primary-700); } /* with box */
any-dropdown::part(rootFocused) { box-shadow: none; } /* with root */
any-listbox::part(ink) { background: rgb(0 0 0 / 0.1); } /* from its options' ripple */
any-input-number::part(input) { text-align: right; } /* from its inner InputText */
```

Up to 0.12 InputText, InputNumber and InputTextarea rendered into their light DOM, so page CSS such
as `any-input-text input { … }` reached the native field. Since 0.13.0 they are shadow components:
style the field through `::part(input)` (`::part(textarea)`), `pt` or `externalStyles`. A width set
on the InputNumber host reaches its input.

0.13.0 renamed the older `any-*` parts and rendered them next to the new names; 1.0.0 removed them,
so a selector with an old name matches nothing:

| Component | Old part (removed in 1.0) | New part |
| --------- | ------------------------- | -------- |
| Badge | `any-badge` | `badge` |
| Button | `any-button`, `any-button-label`, `any-ink` | `root`, `label`, `ink` |
| Checkbox | `any-checkbox-box`, `any-checkbox-box-highlight` | `box`, `boxChecked` |
| Dropdown | `any-dropdown`, `any-dropdown-focused`, `any-ink` | `root`, `rootFocused`, `ink` |
| InputText, InputNumber | `any-inputtext` | `input` |
| Listbox | `any-checkbox-box-highlight`, `any-ink` | `boxChecked`, `ink` |
| MultiSelect, TabView, RippleEffect | `any-ink` | `ink` |

`any-checkbox-box` matched only an unchecked box; `box` matches every box, so pair it with
`boxChecked` for the checked state.

## Tailwind CSS

`@anywhere-ui/core` ships a Tailwind CSS integration for v4 and v3: a **theme bridge** (the
components take their primary color, surfaces, radius, font and dark mode from your Tailwind theme),
**utilities** for the AnywhereUI tokens, and a `part-<name>:` variant for the CSS parts.

Tailwind CSS v4, in your stylesheet:

```css
@layer theme, base, anywhere-ui, components, utilities;
@import "tailwindcss";
@import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
@import "@anywhere-ui/core/css/tailwind.css";

@custom-variant dark (&:where(.dark, .dark *)); /* when dark mode is a class */

@theme {
  --color-primary-500: var(--color-teal-500); /* ... every step from 50 to 950 */
}
```

The bridge reads `--color-primary-*` (indigo by default), `--color-surface-*` (white and slate by
default), `--color-red-600` (400 in dark) for errors, `--radius-md` and `--font-sans`, and follows your `dark` variant (the system preference by
default). It replaces the AnywhereUI theme; to keep a named theme and only add the utilities,
import `@anywhere-ui/core/css/tailwind-utilities.css` instead.

Tailwind CSS v3, in `tailwind.config.js`:

```js
module.exports = {
  darkMode: "class",
  theme: { extend: { colors: { primary: require("tailwindcss/colors").teal } } },
  plugins: [require("@anywhere-ui/core/tailwind")],
  // or require("@anywhere-ui/core/tailwind")({ bridge: false }) to keep the AnywhereUI theme,
  // and { dark: ":root[data-mode=dark]" } for a darkMode the plugin cannot read
};
```

Both add `bg-any-primary` (and `-50` … `-950`, `-contrast`), `*-any-surface-0` … `950`,
`text-any-text`, `text-any-emphasis`, `text-any-muted`, `border-any-border`, `border-any-surface`,
`bg-any-content`, `bg-any-field`, `bg-any-highlight`, `ring-any-focus`, `text-any-error`,
`rounded-any` and `font-any`, which follow the active theme and dark mode, and `part-<name>:` for
every part (`part-[name]:` for any other):

```html
<any-button class="part-root:rounded-full part-root:px-6" label="Save"></any-button>
```

Tailwind classes in Pass Through options need the stylesheet inside the components: call
`adoptStyles()` with it (Vite: `import css from "./app.css?inline"`; elsewhere the page's `<link>`).
A `dark:` variant based on a class cannot see `<html class="dark">` from inside a shadow root, so
use the `any-*` utilities there. See the
[Tailwind CSS page](https://adaleks.github.io/anywhere-ui-showcase-production/tailwind) for the
setup per bundler, UnoCSS and DaisyUI.

## Bootstrap and Bulma

For an app built with Bootstrap 5.3 or Bulma 1.x, load a theme bridge after the framework and the
AnywhereUI stylesheet. It sets the seed tokens from the framework's CSS variables, so the components
take its primary color, surfaces, fields, radius, font and dark mode, without JavaScript:

```css
@import "bootstrap/dist/css/bootstrap.min.css";
@import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
@import "@anywhere-ui/core/css/bootstrap.css";
```

```css
@import "bulma/css/bulma.min.css";
@import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
@import "@anywhere-ui/core/css/bulma.css";
```

- **Bootstrap** reads `--bs-primary` (600 and 700 are the hover and active shades of
  `.btn-primary`), `--bs-body-bg`, `--bs-tertiary-bg`, `--bs-secondary-bg`, `--bs-body-color`,
  `--bs-emphasis-color`, `--bs-secondary-color`, `--bs-border-color`, `--bs-primary-bg-subtle`,
  `--bs-primary-text-emphasis`, `--bs-form-invalid-color`, `--bs-border-radius` and
  `--bs-body-font-family`. Dark mode follows `data-bs-theme="dark"` on `<html>`.
- **Bulma** reads `--bulma-primary` and `--bulma-primary-invert` (600 and 700 from
  `--bulma-primary-h/s/l` and the hover and active deltas), `--bulma-scheme-main`, `-bis`, `-ter`,
  `--bulma-scheme-invert`, `--bulma-text`, `--bulma-text-strong`, `--bulma-text-weak`,
  `--bulma-border`, `--bulma-border-weak`, `--bulma-primary-on-scheme`, `--bulma-danger`,
  `--bulma-radius` and `--bulma-family-primary`. Dark mode follows Bulma: the system preference,
  or `data-theme="dark"` / `class="theme-dark"` on `<html>` (`data-theme="light"` forces light).
  Bulma's `data-theme` is also the attribute of the AnywhereUI named themes: with the bridge no
  named theme is needed, and to combine one with Bulma, set it as `<html theme="…">`.

A theme set on an inner element (`data-bs-theme` or `data-theme` on a section) is not followed: the
tokens are resolved on `<html>`. The bridges win over the AnywhereUI named themes; a seed set on
`:root` after the bridge changes one value. See the
[CSS frameworks page](https://adaleks.github.io/anywhere-ui-showcase-production/css-frameworks) for
the full mapping and live samples next to the frameworks' own markup.

## Server-side rendering

`@anywhere-ui/core/hydrate` renders the components on the server (Node). Pass your page's HTML
through `renderToString()` and every component comes out with its markup and styles as Declarative
Shadow DOM, so the page looks right before any JavaScript runs; the regular build hydrates it in the
browser.

```js
import { renderToString } from "@anywhere-ui/core/hydrate";

const { html } = await renderToString(pageHtml, {
  serializeShadowRoot: "declarative-shadow-dom",
  fullDocument: true,
});
```

Load the components on the client as usual (the loader or `dist/components`); they pick up the
server markup instead of rendering again.

- The server only sees attributes, so the object and array props that hold a component's data
  take JSON in their attribute: `options` (Dropdown, MultiSelect, Listbox, SelectButton,
  AutoComplete), `items` (Menu, Menubar, Breadcrumb, ContextMenu), `nodes`, `expandedKeys` and
  `selectedKeys` (Tree), `rowsPerPageOptions` (Paginator) and a DataTable's `value`, `columns`,
  `selection`, `expandedRows`, `expandedRowGroups`, `filters`, `multiSortMeta`, `hiddenColumns`
  and `columnOrder`, and a TreeTable's `value`, `columns`, `expandedKeys`, `selectedKeys` and
  `filters`. The server renders that data, and the browser reads the same JSON while it
  hydrates; a property set later wins as usual. The framework integrations below write it for you.

  ```html
  <any-dropdown value="RM" options='[{"label":"New York","value":"NY"},{"label":"Rome","value":"RM"}]'></any-dropdown>
  ```

  Functions (a DataTable's `rowClass`, a menu item's `command`), elements (`target`) and dates
  (DatePicker `presets`) do not survive JSON: they reach the component when it hydrates in the
  browser.
- Overlays and modals render closed on the server and open on the client.
- Next.js (App Router): `@anywhere-ui/react/next`, see the
  [React README](https://github.com/adaleks/anywhere-ui/tree/main/packages/react#server-side-rendering-nextjs).
- Nuxt: the `@anywhere-ui/vue/nuxt` module, see the
  [Vue README](https://github.com/adaleks/anywhere-ui/tree/main/packages/vue#server-side-rendering-nuxt).
- Angular SSR: `@anywhere-ui/angular/ssr`, see the
  [Angular README](https://github.com/adaleks/anywhere-ui/tree/main/packages/angular/projects/anywhere-ui#server-side-rendering-angular-ssr).
- SvelteKit: the `handle` hook from `@anywhere-ui/svelte/kit`, see the
  [Svelte README](https://github.com/adaleks/anywhere-ui/tree/main/packages/svelte#server-side-rendering-sveltekit).

## Migrating to 1.0

0.13.0, the release candidate for 1.0.0, renamed the names that did not follow the conventions and
kept every old name working next to the new one. 1.0.0 removes the old names and makes
`deviceMode: "auto"` the default. To move an app from 0.12:

1. Update to 0.13.0 first if you can. Nothing breaks there, and every old name is marked
   `@deprecated` in the types.
2. Replace the renamed [events](#events), [CSS parts](#css-parts) and [props and methods](#props-and-methods)
   (the tables above list every one): `npx @anywhere-ui/migrate` rewrites them in your files, in every
   framework's syntax, and lists what needs a hand (`--dry-run` shows the changes first; Angular apps
   get it from `ng update @anywhere-ui/angular`). See the
   [`@anywhere-ui/migrate` README](https://github.com/adaleks/anywhere-ui/tree/main/packages/migrate#readme).
3. Style InputText, InputNumber and InputTextarea through their parts: their field is in the shadow DOM
   since 0.13.0, so selectors such as `any-input-text input` no longer reach it.
4. Choose the device mode: `setupConfig({ deviceMode: "desktop" })` keeps the desktop presentation after
   1.0.0 (see [Mobile mode](#mobile-mode)).
5. Set the [seed tokens](#theming) instead of the older theme variables and the removed `--*RGBValue`
   channels.
6. Update to 1.0.0. A name left over fails quietly (a listener of an old event never runs, an old
   `::part()` matches nothing), so run `npx @anywhere-ui/migrate --check` in CI until it passes.

The [Migrating to 1.0 guide](https://adaleks.github.io/anywhere-ui-showcase-production/migration) has
the complete tables with notes, the names as each framework writes them and examples for every step.

## Framework bindings

The core package works with plain HTML and JavaScript. These packages add typed wrappers and framework-specific event/property handling:

- [@anywhere-ui/angular](https://www.npmjs.com/package/@anywhere-ui/angular)
- [@anywhere-ui/react](https://www.npmjs.com/package/@anywhere-ui/react)
- [@anywhere-ui/vue](https://www.npmjs.com/package/@anywhere-ui/vue)
- [@anywhere-ui/svelte](https://www.npmjs.com/package/@anywhere-ui/svelte)

## Author

👤 **Goran Jovanović**

- GitHub: [@gjovanovicst](https://github.com/gjovanovicst)
- Organization: [Adaleks Technology](https://github.com/adaleks)
- LinkedIn: [goran-jovanović](https://www.linkedin.com/in/goran-jovanovi%C4%87-11a51456)

## Development

```bash
npm install
npm start                 # showcase on http://127.0.0.1:3333
npm run build             # core + framework bindings
npm test                  # unit tests
npm run test:e2e          # browser tests
npm run test:e2e:changed  # repeats the browser tests the branch affects
npm run audit:showcase
npm run audit:pt
npm run audit:inputs
npm run audit:packages
```

Pass Through previews are anatomy mockups: each section is rendered visibly at once and verified by
`test:pt`, including exact hover highlighting.

## Contributing

Contributions are welcome. Open an issue or a pull request against [adaleks/anywhere-ui](https://github.com/adaleks/anywhere-ui).

## License

Copyright © 2026 [Adaleks Technology](https://github.com/adaleks).<br />
This project is [MIT](https://github.com/adaleks/anywhere-ui/blob/main/LICENSE) licensed.
