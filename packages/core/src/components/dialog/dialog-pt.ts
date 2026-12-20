import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the dialog.
 */
export interface AnyDialogPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Backdrop element. */
  mask?: PTSection;
  /** Panel wrapper. */
  wrapper?: PTSection;
  /** Dialog panel. */
  panel?: PTSection;
  /** Header. */
  header?: PTSection;
  /** Header title. */
  title?: PTSection;
  /** Close button. */
  closeButton?: PTSection;
  /** Content area. */
  content?: PTSection;
  /** Footer. */
  footer?: PTSection;
  /** Mobile: dimmed layer behind the sheet; tapping it closes the dialog (`dismissableMask`). */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet or full-screen surface (`role="dialog"`). */
  sheet?: PTSection;
  /** Mobile: drag handle of the sheet; drag it up to expand it, down to shrink it or close it (`closable`). */
  sheetHandle?: PTSection;
  /** Mobile: sheet header with the title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable area that holds the dialog content. */
  sheetContent?: PTSection;
  /** Mobile: footer pinned below the content, with the `footer` slot. */
  sheetFooter?: PTSection;
}
