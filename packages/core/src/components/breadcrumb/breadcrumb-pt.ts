import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the breadcrumb.
 */
export interface AnyBreadcrumbPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Breadcrumb list. */
  list?: PTSection;
  /** Item wrapper. */
  item?: PTSection;
  /** Item link. */
  link?: PTSection;
  /** Separator. */
  separator?: PTSection;
  /** Item icon. */
  icon?: PTSection;
  /** Item label. */
  label?: PTSection;
}
