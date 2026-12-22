import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the popover.
 */
export interface AnyPopoverPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Trigger wrapper. */
  trigger?: PTSection;
  /** Popover panel. */
  panel?: PTSection;
  /** Arrow. */
  arrow?: PTSection;
  /** Content area. */
  content?: PTSection;
  /** Mobile: dimmed layer behind the sheet; tapping it closes the popover (`dismissable`). */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet (`role="dialog"`). */
  sheet?: PTSection;
  /** Mobile: drag handle of the sheet; drag it up to expand it, down to shrink it or close it. */
  sheetHandle?: PTSection;
  /** Mobile: sheet header with the title (`header`) and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable area that holds the popover content. */
  sheetContent?: PTSection;
}
