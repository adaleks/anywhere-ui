export const SECTIONS = [
  {
    id: "button",
    title: "Button",
    tag: "any-button",
    description: "Actions with icons, severities and loading state.",
    model: "none",
    events: ["aOnClick"],
    options: [
      { key: "label", type: "text", value: "Primary" },
      {
        key: "icon",
        type: "select",
        value: "fa-solid:arrow-right",
        choices: ["", "fa-solid:arrow-right", "fa-solid:check", "fa-solid:star", "fa-solid:plus"],
      },
      { key: "iconPos", type: "select", value: "right", choices: ["left", "right"] },
      {
        key: "styleClass",
        type: "select",
        value: "",
        choices: ["", "any-button-outlined", "any-button-text", "any-button-raised"],
      },
      { key: "disabled", type: "toggle", value: false },
      { key: "loading", type: "toggle", value: false },
    ],
  },
  {
    id: "input-text",
    title: "InputText",
    tag: "any-input-text",
    description: "Single line text input with float label and states.",
    model: "value",
    initial: "",
    events: ["valueChange"],
    options: [
      { key: "label", type: "text", value: "Name" },
      { key: "placeholder", type: "text", value: "" },
      { key: "floatLabel", type: "toggle", value: true },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
    ],
  },
  {
    id: "input-textarea",
    title: "InputTextarea",
    tag: "any-input-textarea",
    description: "Multi line input with auto resize.",
    model: "value",
    initial: "",
    events: ["valueChange"],
    options: [
      { key: "rows", type: "number", value: 3, min: 2, max: 8 },
      { key: "placeholder", type: "text", value: "Message" },
      { key: "autoResize", type: "toggle", value: true },
      { key: "disabled", type: "toggle", value: false },
    ],
  },
  {
    id: "input-number",
    title: "InputNumber",
    tag: "any-input-number",
    description: "Numeric input with steppers and limits.",
    model: "value",
    initial: 5,
    events: ["valueChange"],
    options: [
      { key: "showButtons", type: "toggle", value: true },
      { key: "min", type: "number", value: 0, min: 0, max: 50 },
      { key: "max", type: "number", value: 100, min: 20, max: 500 },
      { key: "step", type: "number", value: 5, min: 1, max: 20 },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
    ],
  },
  {
    id: "input-switch",
    title: "InputSwitch",
    tag: "any-input-switch",
    description: "Boolean toggle with two states.",
    model: "checked",
    initial: true,
    events: ["valueChange"],
    options: [
      { key: "disabled", type: "toggle", value: false },
      { key: "trueValue", type: "text", value: "true" },
      { key: "falseValue", type: "text", value: "false" },
    ],
  },
  {
    id: "checkbox",
    title: "Checkbox",
    tag: "any-checkbox",
    description:
      "Binary selection with a label. Styled through the Pass Through API.",
    model: "checked",
    initial: true,
    events: ["valueChange"],
    options: [
      { key: "binary", type: "toggle", value: true },
      { key: "label", type: "text", value: "Accept terms" },
      { key: "disabled", type: "toggle", value: false },
    ],
  },
  {
    id: "radio-button",
    title: "RadioButton",
    tag: "any-radio-group",
    description: "Single choice inside a radio group.",
    model: "value",
    initial: "angular",
    events: ["valueChange"],
    options: [
      { key: "disabled", type: "toggle", value: false },
      { key: "name", type: "text", value: "framework" },
    ],
  },
  {
    id: "dropdown",
    title: "Dropdown",
    tag: "any-dropdown",
    description: "Choose a single value from a collection.",
    model: "value",
    initial: null,
    events: ["valueChange"],
    options: [
      { key: "placeholder", type: "text", value: "Select a framework" },
      { key: "filter", type: "toggle", value: true },
      { key: "showClear", type: "toggle", value: true },
      { key: "disabled", type: "toggle", value: false },
    ],
  },
  {
    id: "listbox",
    title: "Listbox",
    tag: "any-listbox",
    description: "Select one or more items from a list.",
    model: "value",
    initial: null,
    events: ["valueChange"],
    options: [
      { key: "filter", type: "toggle", value: true },
      { key: "multiple", type: "toggle", value: false },
      { key: "checkbox", type: "toggle", value: false },
      { key: "disabled", type: "toggle", value: false },
    ],
  },
  {
    id: "multiselect",
    title: "MultiSelect",
    tag: "any-multiselect",
    description: "Pick several items with chips and filtering.",
    model: "value",
    initial: [],
    events: ["valueChange"],
    options: [
      { key: "placeholder", type: "text", value: "Select languages" },
      { key: "filter", type: "toggle", value: true },
      { key: "showClear", type: "toggle", value: true },
      { key: "showToggleAll", type: "toggle", value: true },
      { key: "disabled", type: "toggle", value: false },
    ],
  },
  {
    id: "tab-view",
    title: "TabView",
    tag: "any-tab-view",
    description: "Group content into switchable tabs.",
    model: "none",
    events: [],
    options: [
      { key: "activeIndex", type: "number", value: 0, min: 0, max: 2 },
      { key: "disableSecond", type: "toggle", value: false },
    ],
  },
  {
    id: "virtual-scroller",
    title: "VirtualScroller",
    tag: "any-virtual-scroller",
    description: "Render large lists efficiently.",
    model: "none",
    events: [],
    options: [
      { key: "items", type: "number", value: 100, min: 20, max: 1000, step: 20 },
      { key: "itemSize", type: "number", value: 32, min: 24, max: 56 },
      {
        key: "scrollerHeight",
        type: "select",
        value: "180px",
        choices: ["140px", "180px", "240px"],
      },
    ],
  },
  {
    id: "badge",
    title: "Badge",
    tag: "any-badge",
    description: "Small status indicator.",
    model: "none",
    events: [],
    options: [
      { key: "value", type: "text", value: "New" },
      {
        key: "severity",
        type: "select",
        value: "success",
        choices: ["", "success", "info", "warning", "danger"],
      },
      { key: "size", type: "select", value: "", choices: ["", "sm", "lg", "xl"] },
      { key: "dot", type: "toggle", value: false },
    ],
  },
  {
    id: "ripple-effect",
    title: "RippleEffect",
    tag: "any-ripple-effect",
    description: "Material style ink for any host element.",
    model: "none",
    events: ["aOnClick"],
    options: [{ key: "type", type: "select", value: "bounded", choices: ["bounded", "unbounded"] }],
  },
];

export const FRAMEWORK_OPTIONS = [
  { label: "Angular", value: "angular" },
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Svelte", value: "svelte" },
];

export const CITY_OPTIONS = [
  { label: "New York", value: "ny" },
  { label: "Rome", value: "rome" },
  { label: "London", value: "london" },
  { label: "Istanbul", value: "istanbul" },
  { label: "Paris", value: "paris" },
];

export const LANGUAGE_OPTIONS = [
  { label: "TypeScript", value: "ts" },
  { label: "JavaScript", value: "js" },
  { label: "CSS", value: "css" },
  { label: "HTML", value: "html" },
  { label: "Go", value: "go" },
];

export const labelOf = (value) =>
  value && typeof value === "object" ? value.label ?? value.value : value;

export const labelsOf = (values) =>
  (Array.isArray(values) ? values : []).map((value) => labelOf(value)).join(", ");

export const defaultConfig = () => {
  const config = {};
  for (const section of SECTIONS) {
    config[section.id] = {};
    for (const option of section.options) {
      config[section.id][option.key] = option.value;
    }
    if (section.id === "checkbox") {
      config[section.id].pt = {
        root: {
          style: {
            padding: "0.35rem 0.6rem",
            border: "1px solid var(--accent)",
            borderRadius: "0.75rem",
          },
        },
        box: {
          style: {
            borderRadius: "50%",
            borderColor: "var(--accent)",
          },
        },
      };
    }
  }
  return config;
};

export const defaultValues = () => {
  const values = {};
  for (const section of SECTIONS) {
    if (section.model === "value" || section.model === "checked") {
      values[section.id] = section.initial;
    }
  }
  return values;
};
