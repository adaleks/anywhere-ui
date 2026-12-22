import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the drawer.
 */
export interface AnyDrawerPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Backdrop element. */
  mask?: PTSection;
  /** Panel. */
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
  /** Mobile (bottom drawer): dimmed layer behind the sheet; tapping it closes the drawer (`dismissableMask`). */
  backdrop?: PTSection;
  /** Mobile (bottom drawer): the bottom sheet (`role="dialog"`). */
  sheet?: PTSection;
  /** Mobile (bottom drawer): drag handle of the sheet; drag it up to expand it, down to shrink it or close it (`closable`). */
  sheetHandle?: PTSection;
  /** Mobile (bottom drawer): sheet header with the title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile (bottom drawer): scrollable area that holds the drawer content. */
  sheetContent?: PTSection;
  /** Mobile (bottom drawer): footer pinned below the content, with the `footer` slot. */
  sheetFooter?: PTSection;
}
