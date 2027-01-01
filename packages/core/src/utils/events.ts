import { Build } from "@stencil/core";

/**
 * Every event name an `any-*` component emits (`npm run audit:api` keeps the list
 * equal to the events in `docs.json`).
 */
export const COMPONENT_EVENTS: readonly string[] = [
  "aOnAccept",
  "aOnBlur",
  "aOnClear",
  "aOnClick",
  "aOnClose",
  "aOnClusterChange",
  "aOnClusterWillChange",
  "aOnColumnReorder",
  "aOnColumnResize",
  "aOnComplete",
  "aOnDismiss",
  "aOnEditCancel",
  "aOnEditComplete",
  "aOnEditInit",
  "aOnFocus",
  "aOnHide",
  "aOnHideStart",
  "aOnImageError",
  "aOnInput",
  "aOnItemClick",
  "aOnItemSelect",
  "aOnKeyDown",
  "aOnLazyLoad",
  "aOnNodeSelect",
  "aOnNodeToggle",
  "aOnPanelHide",
  "aOnPanelHideStart",
  "aOnPanelShow",
  "aOnPanelShowStart",
  "aOnQuery",
  "aOnReject",
  "aOnRemove",
  "aOnResize",
  "aOnResizeEnd",
  "aOnResizeStart",
  "aOnRowClick",
  "aOnRowContextMenu",
  "aOnRowDblClick",
  "aOnRowGroupToggle",
  "aOnRowReorder",
  "aOnRowToggle",
  "aOnScrollProgress",
  "aOnSelect",
  "aOnSelectionClear",
  "aOnShow",
  "aOnShowStart",
  "aOnSlideEnd",
  "aOnStateRestore",
  "aOnTabChange",
  "aOnToggle",
  "cellSelectionChange",
  "collapsedChange",
  "columnVisibilityChange",
  "filterChange",
  "pageChange",
  "rowSelectionChange",
  "selectedKeysChange",
  "sortChange",
  "treeSelectionChange",
  "valueChange",
  "virtualRangeChange",
  "visibleChange",
];

const contained = new WeakSet<Node>();

/**
 * Keeps the events of the `any-*` components a component renders for itself inside
 * it. Every event is `composed`, so it reaches the page from inside any shadow root,
 * but a DataTable's own Paginator, Checkbox or Dropdown must not look like the
 * DataTable's `pageChange` or `valueChange` to the page.
 *
 * Pass the shadow root (or, for a component without shadow DOM, the element it
 * renders its content into). Events of the slotted light DOM and of the component's
 * own host pass; handlers on the inner elements run before the boundary stops them.
 * Call it once the boundary exists (`componentDidLoad`); repeated calls do nothing.
 */
export function containComponentEvents(boundary: ShadowRoot | Element | null | undefined) {
  if (!Build.isBrowser || !boundary || contained.has(boundary)) return;
  contained.add(boundary);
  const stop = (event: Event) => {
    const target = event.target as Node | null;
    // a slotted light DOM child is not part of the shadow tree: its events are the page's
    if (target && target !== boundary && boundary.contains(target)) event.stopPropagation();
  };
  for (const name of COMPONENT_EVENTS) boundary.addEventListener(name, stop);
}
