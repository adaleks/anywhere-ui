import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the star rating.
 */
export interface AnyRatingPassThroughOptions extends PTOptions {
  /** The component root, the group of stars. */
  root?: PTSection;
  /** Every star, a radio of the group. */
  star?: PTSection;
  /** The icon inside every star. */
  icon?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
}
