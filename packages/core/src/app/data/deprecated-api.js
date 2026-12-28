// The public names 0.13.0 deprecated: still emitted / rendered next to their
// replacement (the value) until 1.0.0 removes them (#386). The only names outside the
// conventions. `npm run audit:api` and `npm run audit:pt` check them (through
// scripts/deprecated-api.mjs); the showcase lists them on the component pages and in the
// release notes (changes.js, #407), and the migration guide (#384) lists them.

/** The release that deprecated these names, and the issues that renamed them. */
export const DEPRECATED_SINCE = "0.13.0";
export const DEPRECATION_ISSUES = { events: 381, parts: 382, members: 394 };

// The old event names #381 renamed: still emitted after the new name (the value), with the
// same detail, until 1.0.0 removes them (#386). The only names outside the convention; the
// migration guide lists them.
export const DEPRECATED_EVENTS = {
  "confirm-dialog": { accept: "aOnAccept", reject: "aOnReject" },
  "data-table": {
    columnReorder: "aOnColumnReorder", columnResize: "aOnColumnResize", editCancel: "aOnEditCancel",
    editComplete: "aOnEditComplete", editInit: "aOnEditInit", lazyLoad: "aOnLazyLoad",
    rowClick: "aOnRowClick", rowContextMenu: "aOnRowContextMenu", rowDblClick: "aOnRowDblClick",
    rowGroupToggle: "aOnRowGroupToggle", rowReorder: "aOnRowReorder", rowToggle: "aOnRowToggle",
    stateRestore: "aOnStateRestore",
  },
  slider: { slideEnd: "aOnSlideEnd" },
  tree: { nodeExpand: "aOnNodeToggle", nodeSelect: "aOnNodeSelect" },
  // clusterWillChange reads like a state change but is none: aOn, like the rest
  "virtual-scroller": {
    clusterChanged: "aOnClusterChange", clusterWillChange: "aOnClusterWillChange",
    scrollingProgress: "aOnScrollProgress",
  },
};

// The old any-* CSS part aliases #382 replaced with the Pass Through names (the value):
// still rendered next to the new name until 1.0.0 removes them (#386). The only parts
// outside the naming; each is documented as "Deprecated: use `<name>`".
export const DEPRECATED_PARTS = {
  badge: { "any-badge": "badge" },
  button: { "any-button": "root", "any-button-label": "label", "any-ink": "ink" },
  checkbox: { "any-checkbox-box": "box", "any-checkbox-box-highlight": "boxChecked" },
  dropdown: { "any-dropdown": "root", "any-dropdown-focused": "rootFocused", "any-ink": "ink" },
  "input-number": { "any-inputtext": "input" },
  "input-text": { "any-inputtext": "input" },
  listbox: { "any-checkbox-box-highlight": "boxChecked", "any-ink": "ink" },
  multiselect: { "any-ink": "ink" },
  "ripple-effect": { "any-ink": "ink" },
  "tab-view": { "any-ink": "ink" },
};

// The props and methods #394 renamed (the value is the new name): the old member still
// works (it forwards to the new one) and is marked @deprecated until 1.0.0 removes it (#386).
export const DEPRECATED_MEMBERS = {
  button: { getButtonRef: "getNativeElement" },
  checkbox: { inputFocus: "setFocus" },
  "date-picker": { show: "open", hide: "close" },
  dropdown: { isOpened: "visible" },
  "input-number": { anyAriaRequired: "required" },
  "input-switch": { ariaLabeledBy: "ariaLabelledBy" },
  "input-text": { getInputRef: "getNativeElement", anyAriaRequired: "required" },
  "input-textarea": { getInputElement: "getNativeElement" },
  listbox: { setListFocus: "setFocus" },
  menu: { focusFirst: "setFocus" },
  multiselect: { isOpened: "visible" },
  popover: { show: "open" },
  tooltip: { show: "open", hide: "close" },
  "virtual-scroller": { noDataText: "emptyMessage" },
};
