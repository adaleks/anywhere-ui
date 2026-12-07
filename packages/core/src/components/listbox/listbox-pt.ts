import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the listbox.
 */
export interface AnyListboxPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The optional header with filter/toggle-all. */
  header?: PTSection;
  /** The list element. */
  list?: PTSection;
  /** A list item. */
  item?: PTSection;
  /** A group heading. */
  group?: PTSection;
  /** The empty message. */
  empty?: PTSection;
}
