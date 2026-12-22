import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the context menu.
 */
export interface AnyContextMenuPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Overlay panel. */
  panel?: PTSection;
  /** Mobile: dimmed layer behind the action sheet. */
  backdrop?: PTSection;
  /** Mobile: the bottom action sheet. */
  sheet?: PTSection;
  /** Mobile: drag handle of the action sheet. */
  sheetHandle?: PTSection;
  /** Mobile: header with the sheet title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable content area with the menu. */
  sheetContent?: PTSection;
}
