import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the autocomplete.
 */
export interface AnyAutocompletePassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The text input. */
  input?: PTSection;
  /** The suggestions overlay panel. */
  panel?: PTSection;
  /** The loading state. */
  loading?: PTSection;
  /** The empty results state. */
  empty?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
  /** Multiple selection: the field box with the chips and the input. */
  container?: PTSection;
  /** Multiple selection: the chip of a chosen option (in the field and the mobile search). */
  chip?: PTSection;
  /** The button that shows the suggestions without typing (`dropdown`). */
  dropdownButton?: PTSection;
  /** Mobile: the search input at the top of the full-screen search. */
  search?: PTSection;
  /** Mobile, multiple selection: the chosen chips above the suggestions. */
  searchChips?: PTSection;
  /** Mobile: the full-screen search surface (forwarded to `any-overlay`). */
  sheet?: PTSection;
  /** Mobile: the header with the title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: the scrollable content with the search input and the suggestions. */
  sheetContent?: PTSection;
  /** Mobile, multiple selection: the footer with the Done button. */
  sheetFooter?: PTSection;
  /** The label of the field. */
  label?: PTSection;
  /** The holder of the `fieldStart` slot inside the box. */
  fieldStart?: PTSection;
  /** The holder of the `fieldEnd` slot inside the box. */
  fieldEnd?: PTSection;
}
