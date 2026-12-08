/**
 * Pass Through section registry used by the component docs.
 * Keep the names in sync with the component PT interfaces.
 */
export const PASS_THROUGH_SECTIONS = {
  "any-button": [
    { name: "root", description: "Native button element" },
    { name: "content", description: "Custom content slot wrapper" },
    { name: "label", description: "Label span" },
    { name: "icon", description: "Icon span" },
    { name: "loadingIcon", description: "Icon span in loading state" },
    { name: "badge", description: "Badge element" },
  ],
  "any-input-text": [
    { name: "root", description: "Component root" },
    { name: "wrapper", description: "Input and label wrapper" },
    { name: "label", description: "Label element" },
    { name: "input", description: "Native input" },
    { name: "iconLeft", description: "Left icon wrapper" },
    { name: "iconRight", description: "Right icon wrapper" },
  ],
  "any-input-textarea": [
    { name: "root", description: "Component root" },
    { name: "wrapper", description: "Textarea and label wrapper" },
    { name: "label", description: "Label element" },
    { name: "textarea", description: "Native textarea" },
  ],
  "any-input-switch": [
    { name: "root", description: "Component root" },
    { name: "input", description: "Native checkbox input" },
    { name: "slider", description: "Visual slider" },
  ],
  "any-checkbox": [
    { name: "root", description: "Component root" },
    { name: "input", description: "Native checkbox input" },
    { name: "box", description: "Visual checkbox box" },
    { name: "icon", description: "Check icon" },
    { name: "label", description: "Label element" },
  ],
  "any-radio-button": [
    { name: "root", description: "Component root" },
    { name: "input", description: "Native radio input" },
    { name: "box", description: "Visual radio box" },
    { name: "icon", description: "Radio icon" },
    { name: "label", description: "Label element" },
  ],
  "any-radio-group": [{ name: "root", description: "Radio group host" }],
  "any-dropdown": [
    { name: "root", description: "Component root" },
    { name: "label", description: "Selected value label" },
    { name: "trigger", description: "Trigger container" },
    { name: "panel", description: "Overlay panel" },
  ],
  "any-listbox": [
    { name: "root", description: "Component root" },
    { name: "header", description: "Filter/toggle-all header" },
    { name: "list", description: "List element" },
    { name: "item", description: "List item" },
    { name: "group", description: "Group heading" },
    { name: "empty", description: "Empty message" },
  ],
  "any-multiselect": [
    { name: "root", description: "Component root" },
    { name: "label", description: "Selected values label" },
    { name: "trigger", description: "Trigger container" },
    { name: "panel", description: "Overlay panel" },
  ],
  "any-input-number": [
    { name: "root", description: "Component root" },
    { name: "buttonGroup", description: "Stacked button group" },
    { name: "upButton", description: "Increment button wrapper" },
    { name: "downButton", description: "Decrement button wrapper" },
  ],
  "any-tab-view": [
    { name: "root", description: "Component root" },
    { name: "nav", description: "Navigation list" },
    { name: "tab", description: "Tab list item" },
    { name: "navLink", description: "Clickable tab link" },
    { name: "title", description: "Tab title" },
    { name: "panel", description: "Panels container" },
  ],
  "any-virtual-scroller": [
    { name: "root", description: "Component root" },
    { name: "scroller", description: "Scroll container" },
    { name: "content", description: "Content container" },
    { name: "header", description: "Header region" },
    { name: "footer", description: "Footer region" },
  ],
  "any-badge": [{ name: "root", description: "Badge host" }],
  "any-ripple-effect": [
    { name: "root", description: "Ripple host" },
    { name: "ink", description: "Ink element" },
  ],
};
