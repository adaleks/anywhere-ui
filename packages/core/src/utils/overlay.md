# Overlay foundation

`OverlayController` is the shared infrastructure for Dialog, Drawer, Tooltip,
Popover, Menu and future overlays. It owns the portal, positioning, focus,
dismissal and scroll-lock behavior so components only render their panel and
handle their own content.

## Usage

```ts
import { OverlayController } from "../../utils/overlay";

private overlay?: OverlayController;

componentDidLoad() {
  this.overlay = new OverlayController({
    panel: this.panel,
    anchor: this.trigger,
    placement: "bottom-start",
    offset: 8,
    focusTrap: true,
    dismissOnEscape: true,
    dismissOnOutsideClick: true,
  });
}

open() {
  this.overlay?.open();
}

disconnectedCallback() {
  this.overlay?.destroy();
}
```

## Options

| Option | Default | Purpose |
| --- | --- | --- |
| `panel` | required | Element rendered by the component |
| `anchor` | none | Element used for positioning |
| `appendTo` | `document.body` | Portal target, or a function returning it |
| `portal` | `true` | Set `false` to keep the panel inside the component shadow root |
| `placement` | `bottom-start` | Preferred side; flips when it does not fit |
| `offset` | `0` | Gap between anchor and panel |
| `padding` | `8` | Minimum viewport padding |
| `modal` | `false` | Adds `aria-modal="true"` |
| `scrollLock` | `false` | Locks body scroll while open |
| `focusTrap` | `false` | Traps Tab/Shift+Tab inside the panel |
| `autoFocus` | `false` | Focuses the first focusable element on open |
| `restoreFocus` | `true` | Restores focus to the previously active element |
| `dismissOnEscape` | `true` | Closes the top layer on Escape |
| `dismissOnOutsideClick` | `true` | Closes on a pointer event outside panel/anchor |
| `initialFocus` | none | Element or getter used for initial focus |
| `baseZIndex` | `1000` | Starting z-index |
| `autoZIndex` | `true` | Assigns a new z-index from the stack |
| `closeDelay` | `0` | Wait for a leave animation before hiding |
| `onRequestClose` | none | Controlled dismissal: Escape and outside pointers call it (`"escape"` or `"outside"`) instead of closing; the owner closes |
| `deviceMode` | none | Getter for the owner's resolved device mode; a portaled panel gets it as `data-any-device-mode` so mobile tokens still apply |

## Rules

- Always call `destroy()` from the owning component's `disconnectedCallback`.
- Keep the panel's visual styles in the component; the controller sets only
  positioning, visibility and z-index inline.
- The controller sets `data-any-overlay-state="open|closed"` and
  `data-any-overlay-placement="..."` for component CSS.
- Escape and outside-click close only that controller; the shared stack ensures
  Escape closes the topmost layer first.
- `computeOverlayPosition` is a pure helper and can be tested independently.
- Focus trapping and initial focus look through open shadow roots and slots
  (`getFocusableElements`, `getDeepActiveElement`), so slotted content and
  nested `any-*` controls are part of the trap.

## Mobile sheet

`any-overlay` resolves `deviceMode` with `DeviceModeController`. In mobile mode it
renders a bottom sheet (`mobilePresentation="sheet"`) or a full-screen surface
(`"fullscreen"`) instead of the anchored panel, driven by an `OverlayController`
(`portal: false`, focus trap, focus restore, scroll lock, Escape through
`onRequestClose`). It never closes itself: backdrop taps, swipes, Escape and the
full-screen close button emit `aOnDismiss` with the reason, and the owner sets
`visible` to `false`.

Dragging the handle or the header resizes the sheet between two heights: its
content height and the full height (its `max-height`, 3rem below the top). The
height follows the finger; on release a flick decides by its direction and a slow
drag moves to the next height once it went past 64px (or a quarter of the range),
otherwise it snaps back. From the full height a drag down returns to the content
height; only from the content height does a drag down dismiss (`swipe`). A sheet
whose content already fills the screen, or whose owner sets `--anySheetHeight:
100%`, has one height and keeps swipe-to-dismiss. Every opening starts at the
content height; reduced motion drops the settle animation.

Components that open a sheet in mobile mode:

- pass `deviceMode` (and a `header` as the sheet's accessible name) to their
  `any-overlay` and close it on `aOnDismiss`; `showClose` shows the close button in a
  sheet header (by default only the full-screen presentation has it; `false` hides it
  there too), as `any-dropdown`, `any-dialog`, `any-popover`, `any-menubar`, `any-contextmenu` and a
  `bottom` `any-drawer` do (an anchored owner such as `any-popover` renders the sheet
  instead of its anchored panel and drops the panel's `OverlayController` while it is
  mobile; `any-menubar` collapses behind a menu button and shows a mobile
  `any-menu` in the sheet, focusing its first item on `aOnShow`; `any-contextmenu`
  opens the same action sheet on a long press, detected by the shared
  `LongPressController` in `utils/long-press.ts`, which `any-tooltip` uses too;
  `any-breadcrumb` and `any-paginator` open a sheet from a button of their own, the
  collapsed middle items in an `any-menu` and the rows-per-page choices in an
  `any-listbox`, and stop the overlay's and the list's events so none leaves the
  component; `any-data-table` shows one sheet for its sort choices, its column filter
  list, one column's filter (Clear and Apply in the footer) and its column chooser,
  in place of the desktop `OverlayController` popups, and swaps the content while the
  sheet stays open);
- may fill the `header` slot (custom title markup) and the `footer` slot: actions
  pinned below the scrolling content (`sheetFooter`), as `any-dialog` and
  `any-drawer` do by forwarding their own `footer` slot and `any-date-picker` does with Today, Clear
  and Done. The sheet follows the visual viewport, so the
  footer stays above the on-screen keyboard;
- spread `MOBILE_SHEET_SECTIONS` (`app/data/pass-through-sections.js`) into their
  PT sections (plus `MOBILE_SHEET_FOOTER_SECTION` with a footer) and forward
  `backdrop`, `sheet`, `sheetHandle`, `sheetHeader`, `sheetContent` and
  `sheetFooter` to the overlay's `pt`;
- may mark one slotted element with `autofocus` to take the focus when the sheet
  opens (otherwise the sheet surface takes it), as the search field of
  `any-autocomplete`'s full-screen search does. An owner that focuses its own
  element right after opening (`any-date-picker` focuses the selected day) keeps
  that focus: the controller retries its initial focus on the next frame only
  when the first attempt did not land and nothing moved the focus since. The full-screen presentation has
  no handle and covers its backdrop, so a full-screen-only owner forwards just
  `sheet`, `sheetHeader` and `sheetContent`, plus `sheetFooter` when it fills the
  `footer` slot (the multiple selection of `any-autocomplete` puts its Done button
  there: a pick keeps the search open, Done closes it);
- return the focus to their control when the sheet closes without raising the
  on-screen keyboard (#460): the element they focus is not an editable text field
  (`any-dropdown` focuses its combobox, the one the sheet restores the focus to, so
  the focus moves once), has `inputmode="none"` (the hidden combobox input of
  `any-multiselect` and `any-dropdown`) or is read-only (`any-date-picker`'s field,
  `any-autocomplete`'s in mobile mode). A phone opens its keyboard for a focused
  text field, and closes it again when the focus leaves, so a field focused for a
  moment makes the keyboard flash. `trackFocus()` / `focusTrail()` in
  `utils/test/mobile.ts` record every focus move, and the mobile e2e tests check
  that none raises the keyboard.

An owner that keeps its own panel in mobile mode closes it with its own gesture:
a `left`, `right` or `top` `any-drawer` stays on its `OverlayController`, fits the
screen and closes with a swipe towards its edge (pointer events with
`touch-action: pan-y` on a side panel, so the content still scrolls; a top panel
swipes from its header, footer and bottom grab strip).

`any-tooltip` has no sheet: in mobile mode there is no hover, so a tap on its
trigger shows it, or a long press when the trigger has its own tap action (a
button, a link, a field); a tap elsewhere or `touchHideDelay` hides it, and the
panel ignores pointer events, so it never blocks the trigger's own tap.
