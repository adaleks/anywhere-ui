import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the badge.
 */
export interface AnyBadgePassThroughOptions extends PTOptions {
  /** The badge host. */
  root?: PTSection;
}
