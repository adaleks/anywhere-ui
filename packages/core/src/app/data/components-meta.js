export const COMPONENTS = [
  {
    name: "Checkbox",
    path: "/checkbox",
    category: "Form",
    icon: "fa-solid:check-square",
    description: "Binary or grouped selection with a label and helper text.",
  },
  {
    name: "Dropdown",
    path: "/dropdown",
    category: "Form",
    icon: "fa-solid:list",
    description: "Select a single value from a list, with filtering and templating.",
  },
  {
    name: "InputSwitch",
    path: "/input-switch",
    category: "Form",
    icon: "fa-solid:toggle-on",
    description: "Toggle between two states, with labels and preselection.",
  },
  {
    name: "InputText",
    path: "/input-text",
    category: "Form",
    icon: "fa-solid:font",
    description: "Single line text input with icons, float label and clear button.",
  },
  {
    name: "InputTextarea",
    path: "/textarea",
    category: "Form",
    icon: "fa-solid:align-left",
    description: "Multi line text input with auto resize and float labels.",
  },
  {
    name: "InputNumber",
    path: "/input-number",
    category: "Form",
    icon: "fa-solid:hashtag",
    description: "Numeric input with formatting, currency, locale and steppers.",
  },
  {
    name: "Listbox",
    path: "/listbox",
    category: "Form",
    icon: "fa-solid:list-ul",
    description: "Select one or more values from a list, optionally grouped.",
  },
  {
    name: "MultiSelect",
    path: "/multiselect",
    category: "Form",
    icon: "fa-solid:list-check",
    description: "Pick multiple items with chips, filtering and virtual scrolling.",
  },
  {
    name: "RadioButton",
    path: "/radio-button",
    category: "Form",
    icon: "fa-solid:dot-circle",
    description: "Single choice inside a radio group, with disabled options.",
  },
  {
    name: "Button",
    path: "/button",
    category: "Button",
    icon: "fa-solid:hand-pointer",
    description: "Actions with icons, severities, sizes, badges and loading.",
  },
  {
    name: "VirtualScroller",
    path: "/virtual-scroller",
    category: "Data",
    icon: "fa-solid:stream",
    description: "Render very large lists efficiently, with lazy pages.",
  },
  {
    name: "TabView",
    path: "/tab-view",
    category: "Panel",
    icon: "fa-solid:table-columns",
    description: "Group content into tabs, with programmatic and disabled panels.",
  },
  {
    name: "Badge",
    path: "/badge",
    category: "Misc",
    icon: "fa-solid:tag",
    description: "Small status indicator, inline or positioned on an element.",
  },
  {
    name: "RippleEffect",
    path: "/ripple-effect",
    category: "Ripple",
    icon: "fa-solid:circle-notch",
    description: "Material style ripple ink for any host element.",
  },
];

export const findComponentByName = (name) =>
  COMPONENTS.find((component) => component.name.toLowerCase() === String(name).toLowerCase());

export const findComponentByPath = (path) =>
  COMPONENTS.find((component) => component.path === path);
