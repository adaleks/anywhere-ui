import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the menu.
 */
export interface AnyMenuPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Menu list. */
  list?: PTSection;
  /** Menu item. */
  item?: PTSection;
  /** Item link/button. */
  itemLink?: PTSection;
  /** Item icon. */
  icon?: PTSection;
  /** Item label. */
  label?: PTSection;
  /** Submenu container. */
  submenu?: PTSection;
  /** Separator. */
  separator?: PTSection;
  /** Mobile: the back item at the top of an opened submenu (drill-down). */
  back?: PTSection;
}
