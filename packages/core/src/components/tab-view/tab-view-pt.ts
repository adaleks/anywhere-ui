import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the tab view.
 */
export interface AnyTabViewPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The tab navigation list. */
  nav?: PTSection;
  /** A tab list item. */
  tab?: PTSection;
  /** The clickable tab link. */
  navLink?: PTSection;
  /** The tab title. */
  title?: PTSection;
  /** The panels container. */
  panel?: PTSection;
}
