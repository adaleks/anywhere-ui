import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the virtual scroller.
 */
export interface AnyVirtualScrollerPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The scroll container. */
  scroller?: PTSection;
  /** The content container. */
  content?: PTSection;
  /** The optional header. */
  header?: PTSection;
  /** The footer. */
  footer?: PTSection;
}
