import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the tooltip.
 */
export interface AnyTooltipPassThroughOptions extends PTOptions {
  /** Host/trigger element. */
  root?: PTSection;
  /** Tooltip panel. */
  panel?: PTSection;
  /** Tooltip text content. */
  content?: PTSection;
}
