import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the dropdown.
 */
export interface AnyDropdownPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The selected value label. */
  label?: PTSection;
  /** The trigger container. */
  trigger?: PTSection;
  /** The overlay panel. */
  panel?: PTSection;
  /** Mobile: dimmed layer behind the sheet; tapping it closes the dropdown. */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet that holds the options. */
  sheet?: PTSection;
  /** Mobile: drag handle; drag it up to expand the sheet, down to shrink or close it. */
  sheetHandle?: PTSection;
  /** Mobile: sheet header with the title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable content of the sheet (filter and options). */
  sheetContent?: PTSection;
}
