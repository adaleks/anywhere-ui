import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the accordion and its panels. The panel sections
 * set on the accordion apply to every panel without its own `pt`.
 */
export interface AnyAccordionPassThroughOptions extends PTOptions {
  /** Host element (the accordion or a panel). */
  root?: PTSection;
  /** Panel wrapper. */
  panel?: PTSection;
  /** Header button. */
  header?: PTSection;
  /** Header title. */
  title?: PTSection;
  /** Expand indicator. */
  toggleIcon?: PTSection;
  /** Panel content. */
  content?: PTSection;
}
