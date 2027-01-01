/**
 * Mobile mode support per component, used by the showcase (Mobile Mode page,
 * device preview) and guarded by `npm run audit:mobile`.
 *
 * Every public component (every tag in PASS_THROUGH_SECTIONS) is listed:
 * - status "planned": the milestone and issue that bring its mobile presentation;
 * - status "supported": the component resolves `deviceMode` with
 *   DeviceModeController, ships `test/<name>.mobile.e2e.ts` (including the
 *   `unstyled` reset), a "mobile" showcase section, a `deviceMode` option in
 *   the examples, and lists its mobile-only Pass Through sections in
 *   `sections` (marked `mobile: true` in pass-through-sections.js).
 */
export const MOBILE_SUPPORT = [
  // 0.10.0: pilots
  { tag: "any-button", status: "supported", milestone: "0.10.0", issue: 260, sections: [] },
  { tag: "any-input-text", status: "supported", milestone: "0.10.0", issue: 260, sections: [] },
  { tag: "any-input-textarea", status: "supported", milestone: "0.10.0", issue: 260, sections: [] },
  {
    tag: "any-dropdown",
    status: "supported",
    milestone: "0.10.0",
    issue: 261,
    sections: ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"],
  },
  {
    tag: "any-dialog",
    status: "supported",
    milestone: "0.10.0",
    issue: 262,
    sections: ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent", "sheetFooter"],
  },
  {
    tag: "any-confirm-dialog",
    status: "supported",
    milestone: "0.10.0",
    issue: 262,
    sections: ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent", "sheetFooter"],
  },

  // 0.11.0: forms and selection
  { tag: "any-input-number", status: "supported", milestone: "0.11.0", issue: 289, sections: [] },
  { tag: "any-input-switch", status: "supported", milestone: "0.11.0", issue: 289, sections: [] },
  { tag: "any-checkbox", status: "supported", milestone: "0.11.0", issue: 289, sections: [] },
  { tag: "any-radio-button", status: "supported", milestone: "0.11.0", issue: 289, sections: [] },
  { tag: "any-radio-group", status: "supported", milestone: "0.11.0", issue: 289, sections: [] },
  { tag: "any-select-button", status: "supported", milestone: "0.11.0", issue: 290, sections: [] },
  { tag: "any-toggle-button", status: "supported", milestone: "0.11.0", issue: 290, sections: [] },
  { tag: "any-slider", status: "supported", milestone: "0.11.0", issue: 290, sections: [] },
  { tag: "any-listbox", status: "supported", milestone: "0.11.0", issue: 291, sections: [] },
  {
    tag: "any-multiselect",
    status: "supported",
    milestone: "0.11.0",
    issue: 291,
    sections: ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent", "sheetFooter"],
  },
  {
    tag: "any-autocomplete",
    status: "supported",
    milestone: "0.11.0",
    issue: 292,
    sections: ["sheet", "sheetHeader", "sheetContent", "search", "searchChips", "sheetFooter"],
  },
  {
    tag: "any-date-picker",
    status: "supported",
    milestone: "0.11.0",
    issue: 293,
    sections: ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent", "sheetFooter", "doneButton"],
  },

  // 0.12.0: navigation, overlays, data and feedback
  {
    tag: "any-drawer",
    status: "supported",
    milestone: "0.12.0",
    issue: 324,
    sections: ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent", "sheetFooter"],
  },
  { tag: "any-tooltip", status: "supported", milestone: "0.12.0", issue: 324, sections: [] },
  {
    tag: "any-popover",
    status: "supported",
    milestone: "0.12.0",
    issue: 324,
    sections: ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"],
  },
  { tag: "any-menu", status: "supported", milestone: "0.12.0", issue: 325, sections: ["back"] },
  {
    tag: "any-menubar",
    status: "supported",
    milestone: "0.12.0",
    issue: 325,
    sections: ["menuButton", "back", "backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"],
  },
  {
    tag: "any-contextmenu",
    status: "supported",
    milestone: "0.12.0",
    issue: 325,
    sections: ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"],
  },
  {
    tag: "any-breadcrumb",
    status: "supported",
    milestone: "0.12.0",
    issue: 326,
    sections: ["overflow", "backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"],
  },
  { tag: "any-toast", status: "supported", milestone: "0.12.0", issue: 329, sections: [] },
  { tag: "any-tab-view", status: "supported", milestone: "0.12.0", issue: 326, sections: [] },
  { tag: "any-accordion", status: "supported", milestone: "0.12.0", issue: 326, sections: [] },
  {
    tag: "any-paginator",
    status: "supported",
    milestone: "0.12.0",
    issue: 327,
    sections: ["pageStatus", "backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"],
  },
  {
    tag: "any-data-table",
    status: "supported",
    milestone: "0.12.0",
    issue: 327,
    sections: [
      "cellLabel",
      "stackHeader",
      "sortButton",
      "filterButton",
      "backdrop",
      "sheet",
      "sheetHandle",
      "sheetHeader",
      "sheetContent",
      "sheetFooter",
    ],
  },
  { tag: "any-tree", status: "supported", milestone: "0.12.0", issue: 328, sections: [] },
  { tag: "any-virtual-scroller", status: "supported", milestone: "0.12.0", issue: 328, sections: [] },
  { tag: "any-badge", status: "supported", milestone: "0.12.0", issue: 329, sections: [] },
  { tag: "any-tag", status: "supported", milestone: "0.12.0", issue: 329, sections: [] },
  { tag: "any-chip", status: "supported", milestone: "0.12.0", issue: 329, sections: [] },
  { tag: "any-skeleton", status: "supported", milestone: "0.12.0", issue: 329, sections: [] },
  { tag: "any-progress-bar", status: "supported", milestone: "0.12.0", issue: 329, sections: [] },
  { tag: "any-ripple-effect", status: "supported", milestone: "0.12.0", issue: 329, sections: [] },

  // 0.13.0: new components
  { tag: "any-password", status: "supported", milestone: "0.13.0", issue: 391, sections: [] },
  // 1.1.0: new components
  { tag: "any-message", status: "supported", milestone: "1.1.0", issue: 420, sections: [] },
  { tag: "any-progress-spinner", status: "supported", milestone: "1.1.0", issue: 421, sections: [] },
  { tag: "any-avatar", status: "supported", milestone: "1.1.0", issue: 422, sections: [] },
  { tag: "any-avatar-group", status: "supported", milestone: "1.1.0", issue: 422, sections: [] },
  { tag: "any-divider", status: "supported", milestone: "1.1.0", issue: 423, sections: [] },
  { tag: "any-card", status: "supported", milestone: "1.2.0", issue: 427, sections: [] },
  { tag: "any-panel", status: "supported", milestone: "1.2.0", issue: 428, sections: [] },
  { tag: "any-fieldset", status: "supported", milestone: "1.2.0", issue: 428, sections: [] },
  { tag: "any-toolbar", status: "supported", milestone: "1.2.0", issue: 429, sections: [] },
  { tag: "any-splitter", status: "supported", milestone: "1.2.0", issue: 430, sections: [] },
  { tag: "any-input-mask", status: "supported", milestone: "1.1.0", issue: 424, sections: [] },
  { tag: "any-input-otp", status: "supported", milestone: "1.1.0", issue: 425, sections: [] },
  { tag: "any-rating", status: "supported", milestone: "1.1.0", issue: 426, sections: [] },
  { tag: "any-tree-table", status: "supported", milestone: "1.1.0", issue: 277, sections: [] },
];
