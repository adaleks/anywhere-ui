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
  /** The sort priority number of a column in a multiple sort. */
  sortBadge?: PTSection;
  /** The filter field of a column in the filter row (input, range or summary). */
  filter?: PTSection;
  /** The filter menu button in a header cell. */
  filterMenuButton?: PTSection;
  /** The filter menu panel (match mode, value and Clear/Apply). */
  filterMenu?: PTSection;
  /** The toolbar above the table (holds the column chooser button). */
  toolbar?: PTSection;
  /** The bar of active filter chips (`showFilterChips`). */
  filterChips?: PTSection;
  /** One active filter chip. */
  filterChip?: PTSection;
  /** The "Columns" button that opens the column chooser. */
  columnChooserButton?: PTSection;
  /** The column chooser panel. */
  columnChooser?: PTSection;
  /** The table foot. */
  footer?: PTSection;
  /** A footer cell (footer text and aggregate). */
  footerCell?: PTSection;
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
