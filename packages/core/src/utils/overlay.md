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

## Rules

- Always call `destroy()` from the owning component's `disconnectedCallback`.
- Keep the panel's visual styles in the component; the controller sets only
  positioning, visibility and z-index inline.
- The controller sets `data-any-overlay-state="open|closed"` and
  `data-any-overlay-placement="..."` for component CSS.
- Escape and outside-click close only that controller; the shared stack ensures
  Escape closes the topmost layer first.
- `computeOverlayPosition` is a pure helper and can be tested independently.
