import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the splitter and its panels. The panel sections set
 * on the splitter apply to every panel without its own `pt`.
 */
export interface AnySplitterPassThroughOptions extends PTOptions {
  /** The element around the panels. */
  root?: PTSection;
  /** The content area of a panel. */
  panel?: PTSection;
  /** The gutter after a panel (`role="separator"`). */
  gutter?: PTSection;
  /** The handle drawn in the middle of a gutter. */
  gutterHandle?: PTSection;
}
