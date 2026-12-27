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
  /**
   * A list item (`role="option"`). Its context state has `selected`, `disabled`
   * and `focused` (the keyboard-active option).
   */
  item?: PTSection;
  /** A group heading. */
  group?: PTSection;
  /** The empty message. */
  empty?: PTSection;
  /** Helper or error message below the list. */
  helper?: PTSection;
}
