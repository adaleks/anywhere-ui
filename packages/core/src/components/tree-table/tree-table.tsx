import {
  AttrDeserialize,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";
import { TranslationKeys } from "../../utils/translation-keys";
import { defaultMatchMode, isFilterActive, matchesFilter } from "../data-table/data-table-filter";
import type {
  DataTableFilterMatchMode,
  DataTableFilterMeta,
  DataTableFilters,
} from "../data-table/data-table-filter";
import type { AnyTreeTablePassThroughOptions } from "./tree-table-pt";

/** The key of a node: `expandedKeys` and `selectedKeys` hold it. */
export type TreeTableKey = string | number;

export interface TreeTableNode {
  /** Unique key of the node among all nodes of the table. */
  key: TreeTableKey;
  /** The values of the row, read by the columns' `field`. */
  data: Record<string, any>;
  /** Child rows, shown while the node is expanded. */
  children?: TreeTableNode[];
  /**
   * `false` marks a node whose children load later: it shows a toggle without
   * `children`, expanding it emits `aOnNodeToggle`, and the app then sets its
   * `children` (in a new `value` array) while the toggle shows a spinner.
   */
  leaf?: boolean;
  /** The node cannot be selected; it still expands, so its children stay reachable. */
  disabled?: boolean;
}

/**
 * A column of `any-tree-table`: a subset of the DataTable column definition
 * (`DataTableColumn`), so the same objects describe both tables.
 */
export interface TreeTableColumn {
  /** Field of the node's `data` shown in the column (a dotted path reads nested values). */
  field?: string;
  /** Header text. */
  header?: string;
  /**
   * The column with the indentation, the expand/collapse toggle and, with
   * `selectionMode="checkbox"`, the checkbox. Default: the first column.
   */
  expander?: boolean;
  /** The header sorts the rows by this column; siblings are sorted at every level. */
  sortable?: boolean;
  /**
   * Custom comparator for sorting this column: receives the two cell values
   * and their nodes and returns a negative, zero or positive number for
   * ascending order. Empty values are always sorted last.
   */
  sortCompare?: (left: any, right: any, nodeA: TreeTableNode, nodeB: TreeTableNode) => number;
  /** Shows a filter input for the column in the filter row. */
  filter?: boolean;
  /** How the filter value is edited and compared: `text` (default) or `numeric`. */
  filterType?: "text" | "numeric";
  /** The operator of the filter. Default `contains` for text and `equals` for numeric columns. */
  filterMatchMode?: DataTableFilterMatchMode;
  /** Placeholder of the filter input. */
  filterPlaceholder?: string;
  /** Width of the column (any CSS length). */
  width?: string;
  /** Alignment of the header and the cells. */
  align?: "left" | "center" | "right";
  /**
   * Custom cell content: text, a DOM node or, in JSX/TSX, a virtual node,
   * from the node's `data`, the column and the node.
   */
  body?: (data: any, column: TreeTableColumn, node: TreeTableNode) => any;
}

export interface TreeTableToggleEvent {
  /** The node that expanded or collapsed. */
  node: TreeTableNode;
  /** Whether it is expanded now. */
  expanded: boolean;
}

export interface TreeTableSelectionEvent {
  /** The selected keys after the change (also set as `selectedKeys`). */
  keys: TreeTableKey[];
  /** The node that was selected or unselected. */
  node: TreeTableNode;
}

export interface TreeTableSortEvent {
  /** The field of the sorted column (also set as `sortField`). */
  field: string;
  /** Its direction (also set as `sortOrder`). */
  order: 1 | -1;
}

export interface TreeTableFilterEvent {
  /** All active filters after the change (also set as `filters`). */
  filters: DataTableFilters;
  /** The column whose filter changed. */
  field: string;
  /** Number of nodes that match the filters themselves (their ancestors show too). */
  filteredCount: number;
}

/** A node in the sorted and filtered view, before it is flattened into rows. */
interface ViewNode {
  node: TreeTableNode;
  key: TreeTableKey;
  /** `undefined` when the node has no `children` array (a leaf, or lazy). */
  children?: ViewNode[];
  /** Matches the filters itself. */
  matched: boolean;
  /** Has a descendant that matches the filters. */
  containsMatch: boolean;
}

/** A rendered row. */
interface VisibleRow {
  node: TreeTableNode;
  key: TreeTableKey;
  level: number;
  parent: VisibleRow | null;
  hasChildren: boolean;
  expanded: boolean;
  /** Expanded, but its children have not arrived yet (`leaf: false`). */
  loadingChildren: boolean;
  posinset: number;
  setsize: number;
}

const collator =
  typeof Intl !== "undefined" ? new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }) : null;

const isEmpty = (value: any) => value === null || value === undefined || value === "";

const compareValues = (left: any, right: any): number => {
  if (typeof left === "number" && typeof right === "number") return left - right;
  if (left instanceof Date && right instanceof Date) return left.getTime() - right.getTime();
  if (typeof left === "boolean" && typeof right === "boolean") return Number(left) - Number(right);
  const a = String(left);
  const b = String(right);
  return collator ? collator.compare(a, b) : a < b ? -1 : a > b ? 1 : 0;
};

const fieldValue = (data: any, field: string): any => {
  if (!data || !field) return undefined;
  if (field in data) return data[field];
  return field.split(".").reduce((value, part) => (value == null ? undefined : value[part]), data);
};

/**
 * TreeTable shows hierarchical data in columns: rows expand and collapse,
 * children can load when a row first expands, and rows can be selected one at
 * a time, several at a time or with checkboxes, where a parent shows a partial
 * state while only some of its children are checked. Sorting orders the
 * siblings at every level and filtering keeps the ancestors of every match, so
 * the hierarchy stays intact. It is a `treegrid`: the arrow keys move between
 * rows and expand or collapse them.
 *
 * In mobile mode (`deviceMode`) the rows, toggles and checkboxes are
 * touch-sized, the indentation is compact so deep levels still fit a 320px
 * screen, the table scrolls sideways when its columns do not fit, and a
 * pressed row gets feedback instead of a hover state.
 *
 * @part root - The host element.
 * @part container - The scroll container around the table.
 * @part table - The `<table role="treegrid">`.
 * @part header - The table head (column headers and the filter row).
 * @part headerCell - A column header cell.
 * @part sortButton - The button of a sortable column header.
 * @part sortIcon - The sort arrows of a sortable column header.
 * @part filter - A filter input of the filter row.
 * @part body - The table body.
 * @part row - A row (one node).
 * @part rowSelected - A selected row (together with `row`).
 * @part cell - A body cell.
 * @part rowToggler - The expand/collapse button of a parent row.
 * @part rowCheckbox - The checkbox of a row (`selectionMode="checkbox"`).
 * @part empty - The row shown when there are no rows to show.
 * @part loading - The loading mask over the table (`loading`).
 */
@Component({ tag: "any-tree-table", styleUrl: "tree-table.scss", shadow: true })
export class AnyTreeTable {
  @Element() private element: HTMLElement;

  /** The top-level nodes; a node's `children` are shown while it is expanded. */
  @Prop() value: TreeTableNode[] = [];

  /** Reads `value` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("value")
  protected valueFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /** The columns, in order. */
  @Prop() columns: TreeTableColumn[] = [];

  /** Reads `columns` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("columns")
  protected columnsFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /** Keys of the expanded nodes. */
  @Prop({ mutable: true }) expandedKeys: TreeTableKey[] = [];

  /** Reads `expandedKeys` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("expandedKeys")
  protected expandedKeysFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /**
   * Selection: one row (`single`), several rows (`multiple`, a click toggles a
   * row) or `checkbox`, where checking a row checks its children and a parent
   * is checked once all of its children are; none when unset.
   */
  @Prop() selectionMode: "single" | "multiple" | "checkbox" = null;

  /** Keys of the selected nodes (with `checkbox`, every checked node, parents included). */
  @Prop({ mutable: true }) selectedKeys: TreeTableKey[] = [];

  /** Reads `selectedKeys` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("selectedKeys")
  protected selectedKeysFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /** Field of the sorted column; the rows keep their order when unset. */
  @Prop({ mutable: true }) sortField: string = null;

  /** Direction of the sort: `1` ascending, `-1` descending. */
  @Prop({ mutable: true }) sortOrder: 1 | -1 = 1;

  /**
   * Column filters by field (the DataTable filter model): `{ name: { value:
   * "src", matchMode: "contains" } }`. The filter row edits them.
   */
  @Prop({ mutable: true }) filters: DataTableFilters = {};

  /** Reads `filters` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("filters")
  protected filtersFromAttribute(value: string) {
    return parseJsonAttribute(value, {});
  }

  /**
   * How filtering treats the children of a match: `lenient` shows every
   * descendant of a matching row, `strict` filters the descendants too. The
   * ancestors of a match always show, and expand.
   */
  @Prop() filterMode: "lenient" | "strict" = "lenient";

  /** Text searched in every column with a `field`; matching rows keep their ancestors. */
  @Prop() globalFilter: string = "";

  /** Shows the loading mask over the table and marks it `aria-busy`. */
  @Prop() loading: boolean = false;

  /** Disables the whole table: nothing expands, collapses, sorts, filters or gets selected. */
  @Prop() disabled: boolean = false;

  /** Message shown when there are no rows. */
  @Prop() emptyMessage: string = "No records found.";

  /** Message shown when no row matches the filters. */
  @Prop() emptyFilterMessage: string = "No matching records found.";

  /**
   * Presentation: `mobile` uses touch-sized rows, toggles and checkboxes with
   * a compact indentation, `desktop` the compact rows and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Inline style of the host. */
  @Prop() anyStyle: any = null;

  /** Style class of the host. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the tree table sections. */
  @Prop() pt?: AnyTreeTablePassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /** Emitted when a row expands or collapses; a `leaf: false` node loads its children here. */
  @Event() aOnNodeToggle: EventEmitter<TreeTableToggleEvent>;

  /** Emitted with the selected keys after the selection changes. */
  @Event() selectedKeysChange: EventEmitter<TreeTableSelectionEvent>;

  /** Emitted when a column header changes the sort. */
  @Event() sortChange: EventEmitter<TreeTableSortEvent>;

  /** Emitted when a filter of the filter row changes. */
  @Event() filterChange: EventEmitter<TreeTableFilterEvent>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** The row that holds the table's tab stop. */
  @State() focusedKey: TreeTableKey = null;

  private isUnstyled = false;

  /** Rows of the last render, in order. */
  private visibleRows: VisibleRow[] = [];

  private rowElements = new Map<TreeTableKey, HTMLElement>();

  /** Parent of every loaded node, by key (`null` for a top-level node). */
  private parents = new Map<TreeTableKey, TreeTableNode | null>();

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.expandMatches();
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  // the value and the columns can arrive after the filters: a framework sets
  // its props once the element started (React after hydration)
  @Watch("value")
  @Watch("columns")
  @Watch("filters")
  @Watch("globalFilter")
  filtersChanged() {
    this.expandMatches();
  }

  /** Expands every loaded node that has children. Lazy nodes (`leaf: false`) stay collapsed. */
  @Method()
  async expandAll() {
    if (this.disabled) return;
    const keys: TreeTableKey[] = [];
    const walk = (nodes: TreeTableNode[], path: string) =>
      nodes.forEach((node, index) => {
        const nodePath = `${path}${index}`;
        if (node.children?.length) {
          keys.push(this.keyOf(node, nodePath));
          walk(node.children, `${nodePath}-`);
        }
      });
    walk(this.nodes(), "");
    this.expandedKeys = keys;
  }

  /** Collapses every node. */
  @Method()
  async collapseAll() {
    if (this.disabled) return;
    this.expandedKeys = [];
  }

  private nodes(): TreeTableNode[] {
    return Array.isArray(this.value) ? this.value : [];
  }

  private columnList(): TreeTableColumn[] {
    return Array.isArray(this.columns) ? this.columns : [];
  }

  private keyOf(node: TreeTableNode, path: string): TreeTableKey {
    return node.key ?? path;
  }

  private indexNodes() {
    this.parents.clear();
    const walk = (nodes: TreeTableNode[], parent: TreeTableNode | null, path: string) =>
      nodes.forEach((node, index) => {
        const nodePath = `${path}${index}`;
        this.parents.set(this.keyOf(node, nodePath), parent);
        if (Array.isArray(node.children)) walk(node.children, node, `${nodePath}-`);
      });
    walk(this.nodes(), null, "");
  }

  private filterOf(column: TreeTableColumn): DataTableFilterMeta | undefined {
    const meta = column.field ? this.filters?.[column.field] : undefined;
    return meta ? { ...meta, matchMode: meta.matchMode ?? defaultMatchMode(column) } : undefined;
  }

  private isFiltering(): boolean {
    return (
      !!(this.globalFilter ?? "").trim() ||
      this.columnList().some((column) => isFilterActive(this.filterOf(column)))
    );
  }

  private matches(node: TreeTableNode): boolean {
    const columns = this.columnList();
    for (const column of columns) {
      const meta = this.filterOf(column);
      if (isFilterActive(meta) && !matchesFilter(fieldValue(node.data, column.field), meta, column.filterType)) {
        return false;
      }
    }
    const search = (this.globalFilter ?? "").trim().toLowerCase();
    if (!search) return true;
    return columns.some(
      (column) =>
        column.field && String(fieldValue(node.data, column.field) ?? "").toLowerCase().includes(search)
    );
  }

  private sortView(items: ViewNode[]): ViewNode[] {
    const column = this.sortField
      ? this.columnList().find((item) => item.field === this.sortField)
      : undefined;
    if (!column) return items;
    const order = Number(this.sortOrder) === -1 ? -1 : 1;
    return [...items].sort((a, b) => {
      const left = fieldValue(a.node.data, column.field);
      const right = fieldValue(b.node.data, column.field);
      if (isEmpty(left) || isEmpty(right)) {
        return isEmpty(left) === isEmpty(right) ? 0 : isEmpty(left) ? 1 : -1;
      }
      const result = column.sortCompare
        ? column.sortCompare(left, right, a.node, b.node)
        : compareValues(left, right);
      return result * order;
    });
  }

  /** The sorted and filtered tree. */
  private buildView(nodes: TreeTableNode[], filtering: boolean, path = ""): ViewNode[] {
    const items: ViewNode[] = [];
    nodes.forEach((node, index) => {
      if (!node) return;
      const nodePath = `${path}${index}`;
      const matched = filtering && this.matches(node);
      // lenient: every descendant of a match shows; strict: they are filtered too
      const filterBelow = filtering && !(matched && this.filterMode !== "strict");
      const children = Array.isArray(node.children)
        ? this.buildView(node.children, filterBelow, `${nodePath}-`)
        : undefined;
      const containsMatch = !!children?.some((child) => child.matched || child.containsMatch);
      if (filtering && !matched && !children?.length) return;
      items.push({ node, key: this.keyOf(node, nodePath), children, matched, containsMatch });
    });
    return this.sortView(items);
  }

  private flatten(items: ViewNode[], level: number, parent: VisibleRow | null, rows: VisibleRow[]) {
    const expanded = new Set(this.expandedKeys ?? []);
    items.forEach((item, index) => {
      const lazy = item.node.leaf === false && item.children === undefined;
      const hasChildren = lazy || !!item.children?.length;
      const isExpanded = hasChildren && expanded.has(item.key);
      const row: VisibleRow = {
        node: item.node,
        key: item.key,
        level,
        parent,
        hasChildren,
        expanded: isExpanded,
        loadingChildren: isExpanded && lazy,
        posinset: index + 1,
        setsize: items.length,
      };
      rows.push(row);
      if (isExpanded && item.children) this.flatten(item.children, level + 1, row, rows);
    });
  }

  /** Expands the ancestors of every match while a filter is active. */
  private expandMatches() {
    if (!this.isFiltering()) return;
    const keys: TreeTableKey[] = [];
    const walk = (items: ViewNode[]) =>
      items.forEach((item) => {
        if (item.containsMatch) keys.push(item.key);
        if (item.children) walk(item.children);
      });
    walk(this.buildView(this.nodes(), true));
    const current = this.expandedKeys ?? [];
    const missing = keys.filter((key) => !current.includes(key));
    if (missing.length) this.expandedKeys = [...current, ...missing];
  }

  private countMatches(): number {
    let count = 0;
    const walk = (nodes: TreeTableNode[]) =>
      nodes.forEach((node) => {
        if (!node) return;
        if (this.matches(node)) count++;
        if (Array.isArray(node.children)) walk(node.children);
      });
    if (this.isFiltering()) walk(this.nodes());
    return count;
  }

  private toggle(row: VisibleRow) {
    if (this.disabled || !row.hasChildren) return;
    const expanded = !row.expanded;
    const keys = (this.expandedKeys ?? []).filter((key) => key !== row.key);
    this.expandedKeys = expanded ? [...keys, row.key] : keys;
    this.aOnNodeToggle.emit({ node: row.node, expanded });
  }

  private canSelect(node: TreeTableNode) {
    return !!this.selectionMode && !this.disabled && !node.disabled;
  }

  private select(row: VisibleRow) {
    if (!this.canSelect(row.node)) return;
    const current = this.selectedKeys ?? [];
    const selected = current.includes(row.key);
    let keys: TreeTableKey[];
    if (this.selectionMode === "checkbox") keys = this.toggleChecked(row, !selected);
    else if (this.selectionMode === "multiple") {
      keys = selected ? current.filter((key) => key !== row.key) : [...current, row.key];
    } else keys = selected ? [] : [row.key];
    this.selectedKeys = keys;
    this.selectedKeysChange.emit({ keys, node: row.node });
  }

  /** Checks or unchecks a node with its descendants, then updates its ancestors. */
  private toggleChecked(row: VisibleRow, check: boolean): TreeTableKey[] {
    this.indexNodes();
    const keys = new Set(this.selectedKeys ?? []);
    const path = this.pathOf(row.key);
    const walk = (node: TreeTableNode, nodePath: string) => {
      const key = this.keyOf(node, nodePath);
      if (!node.disabled) check ? keys.add(key) : keys.delete(key);
      node.children?.forEach((child, index) => walk(child, `${nodePath}-${index}`));
    };
    walk(row.node, path);
    let parent = this.parents.get(row.key);
    let parentPath = path.includes("-") ? path.slice(0, path.lastIndexOf("-")) : "";
    while (parent) {
      const parentKey = this.keyOf(parent, parentPath);
      if (!parent.disabled) {
        const children = (parent.children ?? [])
          .map((child, index) => ({ child, key: this.keyOf(child, `${parentPath}-${index}`) }))
          .filter(({ child }) => !child.disabled);
        if (children.length) {
          if (children.every(({ key }) => keys.has(key))) keys.add(parentKey);
          else keys.delete(parentKey);
        }
      }
      parent = this.parents.get(parentKey);
      parentPath = parentPath.includes("-") ? parentPath.slice(0, parentPath.lastIndexOf("-")) : "";
    }
    return [...keys];
  }

  /** The index path of a loaded node (used as the key of a node without one). */
  private pathOf(key: TreeTableKey): string {
    let found = "";
    const walk = (nodes: TreeTableNode[], path: string): boolean =>
      nodes.some((node, index) => {
        const nodePath = `${path}${index}`;
        if (this.keyOf(node, nodePath) === key) {
          found = nodePath;
          return true;
        }
        return Array.isArray(node.children) && walk(node.children, `${nodePath}-`);
      });
    walk(this.nodes(), "");
    return found;
  }

  /** Unchecked nodes with a checked descendant (the partial state). */
  private partialKeys(): Set<TreeTableKey> {
    const partial = new Set<TreeTableKey>();
    if (this.selectionMode !== "checkbox") return partial;
    const selected = new Set(this.selectedKeys ?? []);
    const walk = (nodes: TreeTableNode[], path: string): boolean => {
      let any = false;
      nodes.forEach((node, index) => {
        if (!node) return;
        const nodePath = `${path}${index}`;
        const key = this.keyOf(node, nodePath);
        const below = Array.isArray(node.children) && walk(node.children, `${nodePath}-`);
        if (below && !selected.has(key)) partial.add(key);
        if (below || selected.has(key)) any = true;
      });
      return any;
    };
    walk(this.nodes(), "");
    return partial;
  }

  private sort(column: TreeTableColumn) {
    if (this.disabled || !column.sortable || !column.field) return;
    const order: 1 | -1 = this.sortField === column.field && Number(this.sortOrder) !== -1 ? -1 : 1;
    this.sortField = column.field;
    this.sortOrder = order;
    this.sortChange.emit({ field: column.field, order });
  }

  private changeFilter(column: TreeTableColumn, value: any) {
    if (this.disabled || !column.field) return;
    const filters = { ...(this.filters ?? {}) };
    const meta: DataTableFilterMeta = {
      value,
      matchMode: this.filters?.[column.field]?.matchMode ?? defaultMatchMode(column),
    };
    if (isFilterActive(meta)) filters[column.field] = meta;
    else delete filters[column.field];
    this.filters = filters;
    this.filterChange.emit({ filters, field: column.field, filteredCount: this.countMatches() });
  }

  private focusRow(row: VisibleRow) {
    this.focusedKey = row.key;
    this.rowElements.get(row.key)?.focus();
  }

  /** Whether a click hit a control inside the row (a link or button in a custom cell). */
  private fromControl(event: Event, row: HTMLElement) {
    for (const target of event.composedPath()) {
      if (target === row) return false;
      if (
        target instanceof HTMLElement &&
        target.matches("a[href], button, input, select, textarea, [contenteditable=''], [contenteditable='true']")
      ) {
        return true;
      }
    }
    return false;
  }

  private onRowKeyDown(event: KeyboardEvent, row: VisibleRow) {
    if (this.disabled || event.target !== event.currentTarget) return;
    const rows = this.visibleRows;
    const index = rows.findIndex((item) => item.key === row.key);
    let target: VisibleRow | undefined;
    switch (event.key) {
      case "ArrowDown":
        target = rows[index + 1];
        break;
      case "ArrowUp":
        target = rows[index - 1];
        break;
      case "Home":
        target = rows[0];
        break;
      case "End":
        target = rows[rows.length - 1];
        break;
      case "ArrowRight":
        if (row.hasChildren && !row.expanded) this.toggle(row);
        else if (row.expanded && rows[index + 1]?.parent?.key === row.key) target = rows[index + 1];
        break;
      case "ArrowLeft":
        if (row.expanded) this.toggle(row);
        else if (row.parent) target = rows.find((item) => item.key === row.parent.key);
        break;
      case " ":
        if (this.selectionMode) this.select(row);
        break;
      case "Enter":
        if (row.hasChildren) this.toggle(row);
        else if (this.selectionMode) this.select(row);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (target) this.focusRow(target);
  }

  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(
      getPT(
        "tree-table",
        name,
        this.pt,
        { props: this, state: { ...state, deviceMode: this.resolvedDeviceMode }, instance: this },
        config.get("pt", {})
      )
    );
  }

  private renderContent(content: any) {
    if (typeof Node !== "undefined" && content instanceof Node) {
      return (
        <span
          class="any-tree-table-cell-content"
          ref={(el) => {
            if (el && el.firstChild !== content) el.replaceChildren(content);
          }}
        ></span>
      );
    }
    return <span class="any-tree-table-cell-content">{content}</span>;
  }

  private renderChevron(expanded: boolean) {
    return (
      <svg
        class={classNames("any-tree-table-chevron", expanded && "any-tree-table-chevron-open")}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    );
  }

  private renderHeaderCell(column: TreeTableColumn, index: number) {
    const sorted = !!column.field && this.sortField === column.field;
    const order = Number(this.sortOrder) === -1 ? -1 : 1;
    const cellPT = this.section("headerCell", { column, index, sorted });
    const sortButtonPT = this.section("sortButton", { column, sorted });
    const sortIconPT = this.section("sortIcon", { column, sorted, order });
    const sortable = column.sortable && !!column.field;
    return (
      <th
        {...cellPT.attrs}
        part={classNames("headerCell", cellPT.part)}
        class={classNames(
          "any-tree-table-header-cell",
          column.align && `any-tree-table-align-${column.align}`,
          cellPT.class
        )}
        role="columnheader"
        scope="col"
        style={{ ...(column.width ? { width: column.width } : {}), ...(cellPT.style ?? {}) }}
        aria-sort={sortable ? (sorted ? (order === 1 ? "ascending" : "descending") : "none") : undefined}
      >
        {sortable ? (
          <button
            {...sortButtonPT.attrs}
            type="button"
            part={classNames("sortButton", sortButtonPT.part)}
            class={classNames("any-tree-table-sort", sortButtonPT.class)}
            disabled={this.disabled}
            onClick={() => this.sort(column)}
          >
            <span class="any-tree-table-header-label">{column.header}</span>
            <span
              {...sortIconPT.attrs}
              part={classNames("sortIcon", sortIconPT.part)}
              class={classNames("any-tree-table-sort-icon", sortIconPT.class)}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class={classNames(sorted && order === 1 && "any-tree-table-sort-arrow-active")}
              >
                <path d="M7 10l5-5 5 5" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class={classNames(sorted && order === -1 && "any-tree-table-sort-arrow-active")}
              >
                <path d="M7 14l5 5 5-5" />
              </svg>
            </span>
          </button>
        ) : (
          <span class="any-tree-table-header-label">{column.header}</span>
        )}
      </th>
    );
  }

  private renderFilterCell(column: TreeTableColumn) {
    if (!column.filter || !column.field) return <th class="any-tree-table-filter-cell" role="columnheader"></th>;
    const filterPT = this.section("filter", { column });
    const value = this.filters?.[column.field]?.value;
    const label = `Filter ${column.header ?? column.field}`;
    const placeholder = column.filterPlaceholder ?? "Search";
    return (
      <th class="any-tree-table-filter-cell" role="columnheader">
        {column.filterType === "numeric" ? (
          <any-input-number
            {...filterPT.attrs}
            part={classNames("filter", filterPT.part)}
            class={classNames("any-tree-table-filter", filterPT.class)}
            value={value === null || value === undefined || value === "" ? null : Number(value)}
            useGrouping={false}
            maxFractionDigits={10}
            placeholder={placeholder}
            aTitle={label}
            disabled={this.disabled}
            inputStyle={{ width: "100%" }}
            onAOnInput={(event: CustomEvent) => {
              event.stopPropagation();
              const next = event.detail?.value;
              this.changeFilter(column, next === null || next === undefined || next === "" ? null : Number(next));
            }}
            onValueChange={(event: CustomEvent) => event.stopPropagation()}
          ></any-input-number>
        ) : (
          <any-input-text
            {...filterPT.attrs}
            part={classNames("filter", filterPT.part)}
            class={classNames("any-tree-table-filter", filterPT.class)}
            value={value ?? ""}
            placeholder={placeholder}
            disabled={this.disabled}
            inputStyle={{ width: "100%" }}
            pt={{ input: { "aria-label": label } }}
            onValueChange={(event: CustomEvent) => {
              event.stopPropagation();
              this.changeFilter(column, event.detail || null);
            }}
          ></any-input-text>
        )}
      </th>
    );
  }

  private renderRow(
    row: VisibleRow,
    columns: TreeTableColumn[],
    expanderIndex: number,
    focusKey: TreeTableKey,
    partial: Set<TreeTableKey>
  ) {
    const selected = !!this.selectionMode && (this.selectedKeys ?? []).includes(row.key);
    const indeterminate = partial.has(row.key);
    const selectable = this.canSelect(row.node);
    const state = { node: row.node, level: row.level, selected, expanded: row.expanded };
    const rowPT = this.section("row", state);
    const togglerPT = this.section("rowToggler", state);
    const checkboxPT = this.section("rowCheckbox", { ...state, indeterminate });
    const expanderColumn = columns[expanderIndex];
    const rowLabel = String(fieldValue(row.node.data, expanderColumn?.field) ?? row.key);

    return (
      <tr
        {...rowPT.attrs}
        part={classNames("row", selected && "rowSelected", rowPT.part)}
        class={classNames(
          "any-tree-table-row",
          selected && "any-tree-table-row-selected",
          selectable && "any-tree-table-row-selectable",
          row.node.disabled && "any-tree-table-row-disabled",
          rowPT.class
        )}
        role="row"
        data-key={String(row.key)}
        tabindex={this.disabled ? undefined : row.key === focusKey ? "0" : "-1"}
        aria-level={row.level + 1}
        aria-posinset={row.posinset}
        aria-setsize={row.setsize}
        aria-expanded={row.hasChildren ? String(row.expanded) : undefined}
        // a disabled node cannot be selected but still expands, so its row is not
        // aria-disabled (that would disable its toggle too): it has no aria-selected
        aria-selected={this.selectionMode && !row.node.disabled ? String(selected) : undefined}
        aria-busy={row.loadingChildren ? "true" : undefined}
        ref={(el) => {
          if (el) this.rowElements.set(row.key, el);
        }}
        onFocus={() => {
          if (this.focusedKey !== row.key) this.focusedKey = row.key;
        }}
        onClick={(event) => {
          if (this.fromControl(event, event.currentTarget as HTMLElement)) return;
          this.select(row);
        }}
        onKeyDown={(event) => this.onRowKeyDown(event, row)}
      >
        {columns.map((column, index) => {
          const cellPT = this.section("cell", { ...state, column, index });
          const content = column.body
            ? column.body(row.node.data, column, row.node)
            : fieldValue(row.node.data, column.field);
          return (
            <td
              {...cellPT.attrs}
              part={classNames("cell", cellPT.part)}
              class={classNames(
                "any-tree-table-cell",
                index === expanderIndex && "any-tree-table-expander-cell",
                column.align && `any-tree-table-align-${column.align}`,
                cellPT.class
              )}
              role="gridcell"
            >
              {index === expanderIndex ? (
                <span
                  class="any-tree-table-expander"
                  // the indentation per level is --any-tree-table-indent (compact in mobile mode)
                  style={{ "--any-tree-table-level": String(row.level) }}
                >
                  {row.hasChildren ? (
                    <button
                      {...togglerPT.attrs}
                      type="button"
                      tabindex="-1"
                      part={classNames("rowToggler", togglerPT.part)}
                      class={classNames(
                        "any-tree-table-toggler",
                        row.loadingChildren && "any-tree-table-toggler-loading",
                        togglerPT.class
                      )}
                      aria-label={`${row.expanded ? "Collapse" : "Expand"} ${rowLabel}`}
                      disabled={this.disabled}
                      onClick={(event) => {
                        event.stopPropagation();
                        this.toggle(row);
                      }}
                    >
                      {row.loadingChildren ? (
                        <span class="any-tree-table-spinner" aria-hidden="true"></span>
                      ) : (
                        this.renderChevron(row.expanded)
                      )}
                    </button>
                  ) : (
                    <span class="any-tree-table-toggler-spacer" aria-hidden="true"></span>
                  )}
                  {this.selectionMode === "checkbox" && (
                    <any-checkbox
                      {...checkboxPT.attrs}
                      part={classNames("rowCheckbox", checkboxPT.part)}
                      class={classNames("any-tree-table-checkbox", checkboxPT.class)}
                      binary
                      checked={selected}
                      indeterminate={!selected && indeterminate}
                      disabled={this.disabled || row.node.disabled}
                      anyTabIndex={-1}
                      pt={{ input: { "aria-label": `Select ${rowLabel}` } }}
                      onClick={(event: MouseEvent) => event.stopPropagation()}
                      onValueChange={(event: CustomEvent<{ checked: boolean }>) => {
                        event.stopPropagation();
                        // the checkbox also reports the `checked` a render set (possibly to
                        // the listener of the previous render): only a click that changes
                        // the row's current state selects it
                        const current = (this.selectedKeys ?? []).includes(row.key);
                        if (event.detail?.checked !== current) this.select(row);
                      }}
                    ></any-checkbox>
                  )}
                  {this.renderContent(content)}
                </span>
              ) : (
                this.renderContent(content)
              )}
            </td>
          );
        })}
      </tr>
    );
  }

  render() {
    const columns = this.columnList();
    const filtering = this.isFiltering();
    const rows: VisibleRow[] = [];
    this.flatten(this.buildView(this.nodes(), filtering), 0, null, rows);
    this.visibleRows = rows;
    this.rowElements.clear();
    const expanderIndex = Math.max(0, columns.findIndex((column) => column.expander));
    const hasFilterRow = columns.some((column) => column.filter && column.field);
    const focusKey = rows.some((row) => row.key === this.focusedKey) ? this.focusedKey : rows[0]?.key;
    const partial = this.partialKeys();
    const loadingText = config.get("translations", {})?.[TranslationKeys.LOADING] ?? "Loading";

    const rootPT = this.section("root");
    const containerPT = this.section("container");
    const tablePT = this.section("table");
    const headerPT = this.section("header");
    const bodyPT = this.section("body");
    const emptyPT = this.section("empty", { filtering });
    const loadingPT = this.section("loading");

    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-element",
          "any-component",
          this.disabled && "any-tree-table-disabled",
          this.isUnstyled && "any-unstyled",
          rootPT.class,
          this.styleClass
        )}
        style={rootPT.style || this.anyStyle}
      >
        <div
          {...containerPT.attrs}
          part={classNames("container", containerPT.part)}
          class={classNames("any-tree-table-container", containerPT.class)}
        >
          <table
            {...tablePT.attrs}
            part={classNames("table", tablePT.part)}
            class={classNames("any-tree-table", tablePT.class)}
            role="treegrid"
            aria-multiselectable={
              this.selectionMode === "multiple" || this.selectionMode === "checkbox" ? "true" : undefined
            }
            aria-busy={this.loading ? "true" : undefined}
            aria-disabled={this.disabled ? "true" : undefined}
          >
            <thead
              {...headerPT.attrs}
              part={classNames("header", headerPT.part)}
              class={classNames("any-tree-table-head", headerPT.class)}
            >
              <tr role="row">{columns.map((column, index) => this.renderHeaderCell(column, index))}</tr>
              {hasFilterRow && (
                <tr role="row" class="any-tree-table-filter-row">
                  {columns.map((column) => this.renderFilterCell(column))}
                </tr>
              )}
            </thead>
            <tbody
              {...bodyPT.attrs}
              part={classNames("body", bodyPT.part)}
              class={classNames("any-tree-table-body", bodyPT.class)}
            >
              {rows.length ? (
                rows.map((row) => this.renderRow(row, columns, expanderIndex, focusKey, partial))
              ) : (
                <tr
                  {...emptyPT.attrs}
                  part={classNames("empty", emptyPT.part)}
                  class={classNames("any-tree-table-empty", emptyPT.class)}
                  role="row"
                >
                  <td role="gridcell" colSpan={columns.length || 1}>
                    {this.loading ? "" : filtering ? this.emptyFilterMessage : this.emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {this.loading && (
            <div
              {...loadingPT.attrs}
              part={classNames("loading", loadingPT.part)}
              class={classNames("any-tree-table-loading", loadingPT.class)}
              role="status"
            >
              <span class="any-tree-table-spinner" aria-hidden="true"></span>
              <span class="any-tree-table-loading-text">{loadingText}</span>
            </div>
          )}
        </div>
      </Host>
    );
  }
}
