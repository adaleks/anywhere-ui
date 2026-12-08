import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the ripple effect.
 */
export interface AnyRippleEffectPassThroughOptions extends PTOptions {
  /** The ripple host. */
  root?: PTSection;
  /** The ink element. */
  ink?: PTSection;
}
