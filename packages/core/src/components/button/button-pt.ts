import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the button.
 */
export interface AnyButtonPassThroughOptions extends PTOptions {
  /** The native button element. */
  root?: PTSection;
  /** The button content when the content slot is used. */
  content?: PTSection;
  /** The label span. */
  label?: PTSection;
  /** The icon span. */
  icon?: PTSection;
  /** The icon span while loading. */
  loadingIcon?: PTSection;
  /** The badge element. */
  badge?: PTSection;
}
