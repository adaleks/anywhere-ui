import { Build, EventEmitter } from "@stencil/core";

/**
 * Every event name an `any-*` component emits (`npm run audit:api` keeps the list
 * equal to the events in `docs.json`), the deprecated names included.
 */
export const COMPONENT_EVENTS: readonly string[] = [
  "aOnAccept",
  "aOnBlur",
  "aOnClear",
  "aOnClick",
  "aOnClusterChange",
  "aOnClusterWillChange",
  "aOnColumnReorder",
  "aOnColumnResize",
  "aOnDismiss",
  "aOnEditCancel",
  "aOnEditComplete",
  "aOnEditInit",
  "aOnFocus",
  "aOnHide",
  "aOnHideStart",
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
  "columnVisibilityChange",
  "filterChange",
  "pageChange",
  "rowSelectionChange",
  "sortChange",
  "treeSelectionChange",
  "valueChange",
  "virtualRangeChange",
  "visibleChange",
  // deprecated in 0.13.0, removed in 1.0.0 (#381, #386)
  "accept",
  "clusterChanged",
  "clusterWillChange",
  "columnReorder",
  "columnResize",
  "editCancel",
  "editComplete",
  "editInit",
  "lazyLoad",
  "nodeExpand",
  "nodeSelect",
  "reject",
  "rowClick",
  "rowContextMenu",
  "rowDblClick",
  "rowGroupToggle",
  "rowReorder",
  "rowToggle",
  "scrollingProgress",
  "slideEnd",
  "stateRestore",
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

/**
 * Emits an event and the deprecated name it replaces, with the same detail. The
 * returned event counts as prevented when a listener of either name prevented it.
 */
export function emitRenamed<T>(
  event: EventEmitter<T>,
  deprecated: EventEmitter<T> | undefined,
  detail?: T
): CustomEvent<T> {
  const emitted = event.emit(detail);
  const legacy = deprecated?.emit(detail);
  if (legacy?.defaultPrevented && emitted && !emitted.defaultPrevented) emitted.preventDefault();
  return emitted;
}
