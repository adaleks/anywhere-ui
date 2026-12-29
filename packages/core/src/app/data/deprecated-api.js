// The public names 0.13.0 renamed (the value is the new name): deprecated in 0.13.0, where
// the old name still worked next to the new one, and removed in 1.0.0 (#386). The lists stay
// as the history of the renames: the migration guide (#384) renders its tables from them,
// `npx @anywhere-ui/migrate` (#410) builds its rules from them, and the showcase lists them on
// the component pages and in the release notes (changes.js, #407). `npm run audit:api` and
// `npm run audit:pt` (through scripts/deprecated-api.mjs) fail when an old name comes back.

/** The release that deprecated these names, the one that removed them and the issues. */
export const DEPRECATED_SINCE = "0.13.0";
export const REMOVED_IN = "1.0.0";
export const DEPRECATION_ISSUES = { events: 381, parts: 382, members: 394 };
export const REMOVAL_ISSUE = 386;

// The old event names #381 renamed; 0.13.0 emitted both, with the same detail.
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

// The old any-* CSS part aliases #382 replaced with the Pass Through names; 0.13.0 rendered both.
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

// The props and methods #394 renamed; in 0.13.0 the old member forwarded to the new one.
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
