import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options of `any-overlay`. The sections belong to the mobile
 * presentation (bottom sheet or full screen); the desktop panel is styled by
 * the owning component.
 */
export interface AnyOverlayPassThroughOptions extends PTOptions {
  /** Dimmed layer behind the sheet; tapping it dismisses the sheet. */
  backdrop?: PTSection;
  /** The bottom sheet or full-screen surface (`role="dialog"`). */
  sheet?: PTSection;
  /** Drag handle at the top of the sheet; swipe it down to dismiss. */
  sheetHandle?: PTSection;
  /** Header with the sheet title and the close button (`showClose`, full screen). */
  sheetHeader?: PTSection;
  /** Scrollable content area that holds the slotted panel content. */
  sheetContent?: PTSection;
  /** Footer below the scrollable content, shown when the `footer` slot has content. */
  sheetFooter?: PTSection;
}
