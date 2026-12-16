import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the data table.
 */
export interface AnyDataTablePassThroughOptions extends PTOptions {
  /** The table host. */
  root?: PTSection;
  /** The horizontal scroll container. */
  container?: PTSection;
  /** The table element. */
  table?: PTSection;
  /** The table head. */
  header?: PTSection;
  /** A header cell. */
  headerCell?: PTSection;
  /** Header content wrapper. */
  headerContent?: PTSection;
  /** Sort icon. */
  sortIcon?: PTSection;
  /** Column filter input. */
  filter?: PTSection;
  /** The table body. */
  body?: PTSection;
  /** A body row. */
  row?: PTSection;
  /** A body cell. */
  cell?: PTSection;
  /** The selection cell/checkbox of a body row. */
  selection?: PTSection;
  /** The header cell holding the select-all checkbox. */
  selectAll?: PTSection;
  /** Loading state. */
  loading?: PTSection;
  /** Empty state. */
  empty?: PTSection;
  /** The paginator wrapper. */
  paginator?: PTSection;
}
