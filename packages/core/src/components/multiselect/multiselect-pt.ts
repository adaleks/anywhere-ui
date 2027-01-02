import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the multiselect.
 */
export interface AnyMultiselectPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The selected values label. */
  label?: PTSection;
  /** The trigger container. */
  trigger?: PTSection;
  /** The overlay panel. */
  panel?: PTSection;
  /** Mobile: dimmed layer behind the sheet; tapping it closes the multiselect. */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet that holds the options. */
  sheet?: PTSection;
  /** Mobile: drag handle; drag it up to expand the sheet, down to shrink or close it. */
  sheetHandle?: PTSection;
  /** Mobile: sheet header with the title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable content of the sheet (filter, select all and options). */
  sheetContent?: PTSection;
  /** Mobile: footer with the Done button. */
  sheetFooter?: PTSection;
  /** The label of the field (`label` is the shown value). */
  fieldLabel?: PTSection;
  /** The holder of the `fieldStart` slot inside the box. */
  fieldStart?: PTSection;
  /** The holder of the `fieldEnd` slot inside the box. */
  fieldEnd?: PTSection;
}
