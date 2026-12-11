import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the toast renderer.
 */
export interface AnyToastPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Message list container. */
  container?: PTSection;
  /** A toast message. */
  message?: PTSection;
  /** Severity icon area. */
  icon?: PTSection;
  /** Text wrapper. */
  content?: PTSection;
  /** Summary line. */
  summary?: PTSection;
  /** Detail line. */
  detail?: PTSection;
  /** Close button. */
  closeButton?: PTSection;
}
