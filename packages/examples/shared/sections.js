import { COMPONENT_API } from "./component-api.js";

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
      { key: "ripple", type: "toggle", value: true },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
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
      { key: "floatLabel", type: "select", value: "over", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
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
      { key: "label", type: "text", value: "Message" },
      { key: "floatLabel", type: "select", value: "off", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "rows", type: "number", value: 3, min: 2, max: 8 },
      { key: "placeholder", type: "text", value: "Message" },
      { key: "autoResize", type: "toggle", value: true },
      { key: "disabled", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "password",
    title: "Password",
    tag: "any-password",
    description: "Masked field with a show/hide button and a strength meter; the strength shows inline in mobile mode.",
    model: "value",
    initial: "",
    events: ["valueChange"],
    options: [
      { key: "label", type: "text", value: "Password" },
      { key: "floatLabel", type: "select", value: "off", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "placeholder", type: "text", value: "Choose a password" },
      { key: "toggleMask", type: "toggle", value: true },
      { key: "feedback", type: "toggle", value: true },
      { key: "autocomplete", type: "select", value: "new-password", choices: ["new-password", "current-password"] },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "input-mask",
    title: "InputMask",
    tag: "any-input-mask",
    description: "Text field in a fixed format with optional parts, raw or formatted values and touch sizes in mobile mode.",
    model: "value",
    initial: "",
    events: ["valueChange", "aOnComplete"],
    options: [
      { key: "label", type: "text", value: "Phone" },
      { key: "floatLabel", type: "select", value: "off", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "mask", type: "select", value: "(999) 999-9999", choices: ["(999) 999-9999", "99/99/9999", "a*-999-a999", "(999) 999-9999? x99999"] },
      { key: "slotChar", type: "select", value: "_", choices: ["_", "#", " "] },
      { key: "placeholder", type: "text", value: "(555) 123-4567" },
      { key: "unmask", type: "toggle", value: false },
      { key: "autoClear", type: "toggle", value: true },
      { key: "autocomplete", type: "select", value: "tel-national", choices: ["tel-national", "bday", "off"] },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "rating",
    title: "Rating",
    tag: "any-rating",
    description: "Star rating with the keyboard of a radio group, a hover preview, custom icons and touch-sized stars in mobile mode.",
    model: "value",
    initial: 3,
    events: ["valueChange"],
    options: [
      { key: "stars", type: "number", value: 5, min: 3, max: 10 },
      { key: "cancel", type: "toggle", value: true },
      { key: "selectedIcon", type: "select", value: "", choices: ["", "fa-solid:heart", "fa-solid:thumbs-up"] },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "input-otp",
    title: "InputOtp",
    tag: "any-input-otp",
    description: "One-time code in cells of one character with paste, digits only, a masked PIN and larger cells in mobile mode.",
    model: "value",
    initial: "",
    events: ["valueChange", "aOnComplete"],
    options: [
      { key: "length", type: "number", value: 6, min: 3, max: 8 },
      { key: "integerOnly", type: "toggle", value: true },
      { key: "mask", type: "toggle", value: false },
      { key: "autocomplete", type: "select", value: "one-time-code", choices: ["one-time-code", "off"] },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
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
      { key: "label", type: "text", value: "Weight" },
      { key: "floatLabel", type: "select", value: "off", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "showButtons", type: "toggle", value: true },
      { key: "min", type: "number", value: 0, min: 0, max: 50 },
      { key: "max", type: "number", value: 100, min: 20, max: 500 },
      { key: "step", type: "number", value: 5, min: 1, max: 20 },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "autocomplete",
    title: "AutoComplete",
    tag: "any-autocomplete",
    description: "Free-text suggestions with local or async filtering, custom values, multiple selection with chips and a dropdown button; a full-screen search in mobile mode.",
    model: "value",
    initial: "",
    events: ["valueChange", "aOnQuery"],
    options: [
      { key: "label", type: "text", value: "Framework" },
      { key: "floatLabel", type: "select", value: "off", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "options", type: "json", value: [{ label: "React", value: "react" }, { label: "Vue", value: "vue" }, { label: "Angular", value: "angular" }, { label: "Svelte", value: "svelte" }] },
      { key: "optionLabel", type: "text", value: "label" },
      { key: "optionValue", type: "text", value: "value" },
      { key: "placeholder", type: "text", value: "Search a framework" },
      { key: "multiple", type: "toggle", value: false },
      { key: "dropdown", type: "toggle", value: false },
      { key: "dropdownMode", type: "select", value: "blank", choices: ["blank", "current"] },
      { key: "dropdownLabel", type: "text", value: "Show suggestions" },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "allowCustom", type: "toggle", value: false },
      { key: "minLength", type: "number", value: 0, min: 0, max: 5 },
      { key: "delay", type: "number", value: 0, min: 0, max: 1000 },
      { key: "filter", type: "toggle", value: true },
      { key: "loading", type: "toggle", value: false },
      { key: "emptyMessage", type: "text", value: "No results" },
      { key: "showClear", type: "toggle", value: true },
      { key: "filterMatchMode", type: "select", value: "contains", choices: ["contains", "startsWith", "endsWith", "equals"] },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "header", type: "text", value: "Choose a framework" },
      { key: "closeLabel", type: "text", value: "Close" },
      { key: "doneLabel", type: "text", value: "Done" },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "date-picker",
    title: "DatePicker",
    tag: "any-date-picker",
    description: "Calendar date, range, time, month/year, inline and keyboard selection; a bottom sheet in mobile mode.",
    model: "none",
    events: ["valueChange", "visibleChange"],
    options: [
      { key: "label", type: "text", value: "Departure" },
      { key: "floatLabel", type: "select", value: "off", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "value", type: "json", value: null },
      { key: "selectionMode", type: "select", value: "single", choices: ["single", "range"] },
      { key: "view", type: "select", value: "date", choices: ["date", "month", "year"] },
      { key: "inline", type: "toggle", value: false },
      { key: "appendTo", type: "select", value: "self", choices: ["self", "body"] },
      { key: "showTime", type: "toggle", value: false },
      { key: "timeOnly", type: "toggle", value: false },
      // "auto" leaves hourFormat unset, so the locale decides
      { key: "hourFormat", type: "select", value: "auto", choices: ["auto", "12", "24"], unset: "auto" },
      { key: "presets", type: "json", value: [{ label: "Last 7 days", start: "2024-06-04", end: "2024-06-10" }, { label: "This month", start: "2024-06-01", end: "2024-06-30" }] },
      { key: "numberOfMonths", type: "number", value: 1, min: 1, max: 12 },
      { key: "showWeek", type: "toggle", value: false },
      { key: "weekHeader", type: "text", value: "Wk" },
      { key: "dateTemplate", type: "json", value: null },
      { key: "placeholder", type: "text", value: "Select a date" },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "name", type: "text", value: "travelDate" },
      { key: "minDate", type: "json", value: null },
      { key: "maxDate", type: "json", value: null },
      { key: "disabledDates", type: "json", value: null },
      { key: "locale", type: "text", value: "en-US" },
      { key: "firstDayOfWeek", type: "number", value: 0, min: 0, max: 6 },
      { key: "showButtonBar", type: "toggle", value: true },
      { key: "ariaLabel", type: "text", value: "Choose a date" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "header", type: "text", value: "Choose a date" },
      { key: "closeLabel", type: "text", value: "Close" },
      { key: "doneLabel", type: "text", value: "Done" },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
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
      { key: "trueValue", type: "json", value: true },
      { key: "falseValue", type: "json", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "select-button",
    title: "SelectButton",
    tag: "any-select-button",
    description: "Segmented single or multiple choice built from toggle buttons.",
    model: "value",
    initial: "week",
    events: ["valueChange"],
    options: [
      { key: "options", type: "json", value: [{ label: "Day", value: "day" }, { label: "Week", value: "week" }, { label: "Month", value: "month" }, { label: "Year", value: "year", disabled: true }] },
      { key: "optionLabel", type: "text", value: "label" },
      { key: "optionValue", type: "text", value: "value" },
      { key: "optionDisabled", type: "text", value: "disabled" },
      { key: "optionIcon", type: "text", value: "icon" },
      { key: "multiple", type: "toggle", value: false },
      { key: "allowEmpty", type: "toggle", value: true },
      { key: "size", type: "select", value: "normal", choices: ["small", "normal", "large"] },
      { key: "ariaLabel", type: "text", value: "Period" },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "unstyled", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "slider",
    title: "Slider",
    tag: "any-slider",
    description: "Number or range input with draggable handles, steps and ticks.",
    model: "value",
    initial: 40,
    events: ["valueChange", "aOnSlideEnd"],
    options: [
      { key: "min", type: "number", value: 0, min: -100, max: 100 },
      { key: "max", type: "number", value: 100, min: 1, max: 1000 },
      { key: "step", type: "number", value: 5, min: 1, max: 50 },
      { key: "range", type: "toggle", value: false },
      { key: "orientation", type: "select", value: "horizontal", choices: ["horizontal", "vertical"] },
      { key: "tooltip", type: "select", value: "active", choices: ["none", "active", "always"] },
      { key: "showTicks", type: "toggle", value: false },
      { key: "ariaLabel", type: "text", value: "Volume" },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "unstyled", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "toggle-button",
    title: "ToggleButton",
    tag: "any-toggle-button",
    description: "Two-state button with its own label and icon for each state.",
    model: "checked",
    initial: true,
    events: ["valueChange"],
    options: [
      { key: "checkedLabel", type: "text", value: "Subscribed" },
      { key: "uncheckedLabel", type: "text", value: "Subscribe" },
      { key: "checkedIcon", type: "text", value: "fa-solid:check" },
      { key: "uncheckedIcon", type: "text", value: "fa-solid:plus" },
      { key: "iconPos", type: "select", value: "left", choices: ["left", "right"] },
      { key: "size", type: "select", value: "normal", choices: ["small", "normal", "large"] },
      { key: "ariaLabel", type: "text", value: "" },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "unstyled", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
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
      { key: "indeterminate", type: "toggle", value: false },
      { key: "label", type: "text", value: "Accept terms" },
      { key: "disabled", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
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
      { key: "name", type: "text", value: "framework" },
      { key: "disabled", type: "toggle", value: false },
      { key: "readonly", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "Pick the framework you use most" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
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
      { key: "label", type: "text", value: "Framework" },
      { key: "floatLabel", type: "select", value: "off", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "placeholder", type: "text", value: "Select a framework" },
      { key: "filter", type: "toggle", value: true },
      { key: "showClear", type: "toggle", value: true },
      { key: "disabled", type: "toggle", value: false },
      { key: "appendTo", type: "select", value: "self", choices: ["self", "body"] },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "header", type: "text", value: "Choose a framework" },
    ],
  },
  {
    id: "listbox",
    title: "Listbox",
    tag: "any-listbox",
    description: "Select one or more items from a list; one tab stop, arrows, Home/End, type-ahead and Space/Enter.",
    model: "value",
    initial: null,
    events: ["valueChange"],
    options: [
      { key: "ariaLabel", type: "text", value: "Frameworks" },
      { key: "filter", type: "toggle", value: true },
      { key: "multiple", type: "toggle", value: false },
      { key: "checkbox", type: "toggle", value: false },
      { key: "disabled", type: "toggle", value: false },
      { key: "required", type: "toggle", value: false },
      { key: "invalid", type: "toggle", value: false },
      { key: "helperText", type: "text", value: "" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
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
      { key: "label", type: "text", value: "Languages" },
      { key: "floatLabel", type: "select", value: "off", choices: ["off", "over", "on", "in"], unset: "off", unsetValue: false },
      { key: "floatLabelAnimation", type: "select", value: "slide", choices: ["slide", "fade", "none"] },
      { key: "placeholder", type: "text", value: "Select languages" },
      { key: "filter", type: "toggle", value: true },
      { key: "showClear", type: "toggle", value: true },
      { key: "showToggleAll", type: "toggle", value: true },
      { key: "display", type: "select", value: "comma", choices: ["comma", "chip"] },
      { key: "disabled", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "header", type: "text", value: "Choose languages" },
    ],
  },
  {
    id: "tab-view",
    title: "TabView",
    tag: "any-tab-view",
    description: "Group content into switchable tabs; touch-sized scrolling tabs and optional swipe in mobile mode.",
    model: "none",
    events: ["aOnTabChange"],
    options: [
      { key: "activeIndex", type: "number", value: 0, min: 0, max: 2 },
      { key: "disableSecond", type: "toggle", value: false, demo: true },
      { key: "swipeable", type: "toggle", value: true },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  { id: "skeleton", title: "Skeleton", tag: "any-skeleton", description: "Loading placeholders; mobile text lines match the larger mobile text.", model: "none", events: [], options: [{ key: "width", type: "text", value: "100%" }, { key: "height", type: "text", value: "" }, { key: "shape", type: "select", value: "rectangle", choices: ["rectangle", "circle", "text"] }, { key: "animation", type: "select", value: "pulse", choices: ["shimmer", "wave", "pulse", "none"] }, { key: "borderRadius", type: "text", value: "" }, { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] }, { key: "unstyled", type: "toggle", value: false }, { key: "styleClass", type: "text", value: "" }, { key: "anyStyle", type: "json", value: null }, { key: "pt", type: "json", value: null }] },
  {
    id: "divider",
    title: "Divider",
    tag: "any-divider",
    description: "Horizontal or vertical separator with solid, dashed or dotted lines and optional content; more room in mobile mode.",
    model: "none",
    events: [],
    options: [
      { key: "layout", type: "select", value: "horizontal", choices: ["horizontal", "vertical"] },
      { key: "type", type: "select", value: "solid", choices: ["solid", "dashed", "dotted"] },
      { key: "align", type: "select", value: "center", choices: ["", "left", "center", "right", "top", "bottom"] },
      { key: "content", type: "text", value: "Or continue with", demo: true },
      { key: "ariaLabel", type: "text", value: "" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "card",
    title: "Card",
    tag: "any-card",
    description: "Content container with optional media, a title and a subtitle, the content and a footer for actions; less padding in mobile mode.",
    model: "none",
    events: [],
    options: [
      { key: "header", type: "text", value: "Bamboo Watch" },
      { key: "subtitle", type: "text", value: "Accessories" },
      { key: "media", type: "toggle", value: true, demo: true },
      { key: "footer", type: "toggle", value: true, demo: true },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "panel",
    title: "Panel",
    tag: "any-panel",
    description: "Container with a header, header actions and a footer; toggleable collapses it with an animated height and a touch-sized toggle in mobile mode.",
    model: "none",
    events: ["collapsedChange"],
    options: [
      { key: "header", type: "text", value: "Monthly report" },
      { key: "toggleable", type: "toggle", value: true },
      { key: "collapsed", type: "toggle", value: false },
      { key: "disabled", type: "toggle", value: false },
      { key: "toggleAriaLabel", type: "text", value: "" },
      { key: "icons", type: "toggle", value: true, demo: true },
      { key: "footer", type: "toggle", value: true, demo: true },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "fieldset",
    title: "Fieldset",
    tag: "any-fieldset",
    description: "Native fieldset with a legend; toggleable turns the legend into a button that collapses the content, touch-sized in mobile mode.",
    model: "none",
    events: ["collapsedChange"],
    options: [
      { key: "legend", type: "text", value: "Shipping address" },
      { key: "toggleable", type: "toggle", value: true },
      { key: "collapsed", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "toolbar",
    title: "Toolbar",
    tag: "any-toolbar",
    description: "Bar of actions in start, center and end groups with role=\"toolbar\"; the arrow keys move between its controls, and it wraps or scrolls instead of widening the page.",
    model: "none",
    events: [],
    options: [
      { key: "ariaLabel", type: "text", value: "Files" },
      { key: "overflow", type: "select", value: "wrap", choices: ["wrap", "scroll"] },
      { key: "center", type: "toggle", value: true, demo: true },
      { key: "end", type: "toggle", value: true, demo: true },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "splitter",
    title: "Splitter",
    tag: "any-splitter",
    description: "Resizable panels side by side or one below the other; the gutters follow the pointer and the arrow keys, keep to minSize and can save the sizes.",
    model: "none",
    events: ["aOnResizeStart", "aOnResizeEnd"],
    options: [
      { key: "layout", type: "select", value: "horizontal", choices: ["horizontal", "vertical"] },
      { key: "gutterSize", type: "number", value: 4, min: 1, max: 24 },
      { key: "step", type: "number", value: 5, min: 1, max: 25 },
      { key: "disabled", type: "toggle", value: false },
      { key: "size", type: "number", value: 30, min: 0, max: 100, demo: true },
      { key: "minSize", type: "number", value: 15, min: 0, max: 60, demo: true },
      { key: "stateKey", type: "text", value: "" },
      { key: "stateStorage", type: "select", value: "local", choices: ["local", "session"] },
      { key: "mobileLayout", type: "select", value: "stack", choices: ["stack", "split"] },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "avatar",
    title: "Avatar",
    tag: "any-avatar",
    description: "Image, initials or icon with a fallback for a failed image and a badge slot; a larger normal avatar in mobile mode.",
    model: "none",
    events: ["aOnImageError"],
    options: [
      { key: "label", type: "text", value: "MN" },
      { key: "image", type: "text", value: "" },
      { key: "imageAlt", type: "text", value: "" },
      { key: "icon", type: "text", value: "fa-solid:user" },
      { key: "size", type: "select", value: "large", choices: ["normal", "large", "xlarge"] },
      { key: "shape", type: "select", value: "circle", choices: ["square", "circle"] },
      { key: "ariaLabel", type: "text", value: "Mila Novak" },
      { key: "badge", type: "toggle", value: true, demo: true },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  { id: "progress-spinner", title: "ProgressSpinner", tag: "any-progress-spinner", description: "Indeterminate loading spinner; a larger spinner in mobile mode.", model: "none", events: [], options: [{ key: "strokeWidth", type: "number", value: 4, min: 0.5, max: 20 }, { key: "animationDuration", type: "text", value: "2s" }, { key: "ariaLabel", type: "text", value: "Loading the orders" }, { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] }, { key: "unstyled", type: "toggle", value: false }, { key: "styleClass", type: "text", value: "" }, { key: "anyStyle", type: "json", value: null }, { key: "pt", type: "json", value: null }] },
  { id: "progress-bar", title: "ProgressBar", tag: "any-progress-bar", description: "Determinate and indeterminate progress; a thicker track in mobile mode.", model: "none", events: [], options: [{ key: "value", type: "number", value: 65, min: 0, max: 100 }, { key: "max", type: "number", value: 100, min: 1, max: 1000 }, { key: "mode", type: "select", value: "determinate", choices: ["determinate", "indeterminate"] }, { key: "showValue", type: "toggle", value: true }, { key: "striped", type: "toggle", value: false }, { key: "animated", type: "toggle", value: false }, { key: "label", type: "text", value: "Uploading" }, { key: "unit", type: "text", value: "%" }, { key: "respectReducedMotion", type: "toggle", value: false }, { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] }, { key: "unstyled", type: "toggle", value: false }, { key: "styleClass", type: "text", value: "" }, { key: "anyStyle", type: "json", value: null }, { key: "pt", type: "json", value: null }] },
  { id: "confirm-dialog", title: "ConfirmDialog", tag: "any-confirm-dialog", description: "Confirmation dialog with accept and reject actions.", model: "none", events: ["aOnAccept", "aOnReject", "visibleChange"], options: [{ key: "header", type: "text", value: "Delete project" }, { key: "message", type: "text", value: "This cannot be undone." }, { key: "acceptLabel", type: "text", value: "Accept" }, { key: "rejectLabel", type: "text", value: "Cancel" }, { key: "visible", type: "toggle", value: false }, { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] }, { key: "unstyled", type: "toggle", value: false }, { key: "styleClass", type: "text", value: "" }, { key: "anyStyle", type: "json", value: null }, { key: "pt", type: "json", value: null }] },
  { id: "accordion", title: "Accordion", tag: "any-accordion", description: "Collapsible panels; touch-sized headers and pressed feedback in mobile mode.", model: "none", events: ["aOnToggle"], options: [{ key: "multiple", type: "toggle", value: false }, { key: "collapsible", type: "toggle", value: true }, { key: "disabled", type: "toggle", value: false }, { key: "activeIndex", type: "number", value: 0, min: -1, max: 6 }, { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] }, { key: "unstyled", type: "toggle", value: false }, { key: "styleClass", type: "text", value: "" }, { key: "anyStyle", type: "json", value: null }, { key: "pt", type: "json", value: null }] },
  {
    id: "tree",
    title: "Tree",
    tag: "any-tree",
    description: "Hierarchical nodes with expansion and checkbox selection; touch-sized rows and a compact indentation in mobile mode.",
    model: "none",
    events: ["aOnNodeSelect", "aOnNodeToggle", "treeSelectionChange"],
    options: [
      { key: "nodes", type: "json", value: [{ key: "src", label: "src", children: [{ key: "app", label: "app" }] }, { key: "readme", label: "README.md" }] },
      { key: "selectionMode", type: "select", value: "single", choices: ["", "single", "multiple"] },
      { key: "checkbox", type: "toggle", value: false },
      { key: "expandedKeys", type: "json", value: ["src"] },
      { key: "selectedKeys", type: "json", value: [] },
      { key: "disabled", type: "toggle", value: false },
      { key: "emptyMessage", type: "text", value: "No nodes" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "tree-table",
    title: "TreeTable",
    tag: "any-tree-table",
    description: "Hierarchical rows in columns with lazy children, checkbox selection with a partial state, and sorting and filtering that keep the hierarchy.",
    model: "none",
    events: ["aOnNodeToggle", "selectedKeysChange", "sortChange", "filterChange"],
    options: [
      { key: "columns", type: "json", value: [{ field: "name", header: "Name", expander: true, sortable: true, filter: true }, { field: "size", header: "Size (KB)", align: "right", sortable: true }, { field: "type", header: "Type" }] },
      { key: "value", type: "json", value: [{ key: "src", data: { name: "src", size: 16, type: "Folder" }, children: [{ key: "main", data: { name: "main.ts", size: 2, type: "TypeScript" } }, { key: "styles", data: { name: "styles.css", size: 9, type: "CSS" } }] }, { key: "remote", data: { name: "remote", size: null, type: "Folder" }, leaf: false }, { key: "readme", data: { name: "README.md", size: 4, type: "Markdown" } }] },
      { key: "expandedKeys", type: "json", value: ["src"] },
      { key: "selectionMode", type: "select", value: "checkbox", choices: ["", "single", "multiple", "checkbox"] },
      { key: "selectedKeys", type: "json", value: ["main"] },
      { key: "sortField", type: "select", value: "", choices: ["", "name", "size"] },
      { key: "sortOrder", type: "number", value: 1, min: -1, max: 1 },
      { key: "filters", type: "json", value: {} },
      { key: "filterMode", type: "select", value: "lenient", choices: ["lenient", "strict"] },
      { key: "globalFilter", type: "text", value: "" },
      { key: "loading", type: "toggle", value: false },
      { key: "disabled", type: "toggle", value: false },
      { key: "emptyMessage", type: "text", value: "No records found." },
      { key: "emptyFilterMessage", type: "text", value: "No matching records found." },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "data-table",
    title: "DataTable",
    tag: "any-data-table",
    description: "Sortable, filterable rows with selection and pagination.",
    model: "none",
    events: ["rowSelectionChange", "sortChange", "pageChange", "aOnSelectionClear", "filterChange", "columnVisibilityChange", "aOnLazyLoad", "aOnStateRestore", "aOnRowClick", "aOnRowDblClick", "aOnRowContextMenu", "cellSelectionChange", "aOnRowToggle", "aOnRowGroupToggle", "aOnRowReorder", "aOnColumnResize", "aOnColumnReorder", "aOnEditInit", "aOnEditComplete", "aOnEditCancel", "virtualRangeChange"],
    options: [
      { key: "columns", type: "json", value: [{ field: "name", header: "Name", sortable: true, filter: true, aggregate: "count", footer: "People", editor: "text", required: true }, { field: "role", header: "Role", filter: true, filterOptions: [{ label: "Engineer", value: "Engineer" }, { label: "Admiral", value: "Admiral" }], editor: "dropdown", editorProps: { options: [{ label: "Engineer", value: "Engineer" }, { label: "Admiral", value: "Admiral" }] } }, { field: "born", header: "Born", sortable: true, filter: true, filterType: "numeric", showFilterMenu: true, align: "right", editor: "number" }] },
      { key: "value", type: "json", value: [{ name: "Ada", role: "Engineer", born: 1815 }, { name: "Grace", role: "Admiral", born: 1906 }, { name: "Linus", role: "Engineer", born: 1969 }] },
      { key: "rows", type: "number", value: 2, min: 1, max: 50 },
      { key: "page", type: "number", value: 1, min: 1, max: 100 },
      { key: "paginator", type: "toggle", value: true },
      { key: "showCurrentPageReport", type: "toggle", value: true },
      { key: "selectionMode", type: "select", value: "multiple", choices: ["", "single", "multiple", "cell"] },
      { key: "selection", type: "json", value: [] },
      { key: "dataKey", type: "text", value: "name" },
      { key: "rowClass", type: "json", value: null },
      { key: "rowStyle", type: "json", value: null },
      { key: "expandedRows", type: "json", value: [] },
      { key: "rowExpansion", type: "json", value: null },
      { key: "groupRowsBy", type: "text", value: "" },
      { key: "groupHeader", type: "json", value: null },
      { key: "groupFooter", type: "json", value: null },
      { key: "expandableRowGroups", type: "toggle", value: false },
      { key: "expandedRowGroups", type: "json", value: null },
      { key: "contextMenuSelection", type: "json", value: null },
      { key: "showSelectAll", type: "toggle", value: true },
      { key: "selectAllScope", type: "select", value: "filtered", choices: ["filtered", "page"] },
      { key: "globalFilter", type: "text", value: "" },
      { key: "filters", type: "json", value: {} },
      { key: "filterDisplay", type: "select", value: "row", choices: ["row", "menu"] },
      { key: "filterDelay", type: "number", value: 0, min: 0, max: 2000 },
      { key: "showFilterChips", type: "toggle", value: true },
      { key: "showColumnChooser", type: "toggle", value: true },
      { key: "hiddenColumns", type: "json", value: [] },
      { key: "resizableColumns", type: "toggle", value: true },
      { key: "columnResizeMode", type: "select", value: "fit", choices: ["fit", "expand"] },
      { key: "columnWidths", type: "json", value: {} },
      { key: "reorderableColumns", type: "toggle", value: true },
      { key: "columnOrder", type: "json", value: [] },
      { key: "editMode", type: "select", value: "", choices: ["", "cell", "row"] },
      { key: "readonly", type: "toggle", value: false },
      { key: "disabled", type: "toggle", value: false },
      { key: "aggregateScope", type: "select", value: "filtered", choices: ["filtered", "page"] },
      { key: "sortField", type: "text", value: "" },
      { key: "sortOrder", type: "number", value: 1, min: -1, max: 1 },
      { key: "sortMode", type: "select", value: "single", choices: ["single", "multiple"] },
      { key: "multiSortMeta", type: "json", value: [] },
      { key: "lazy", type: "toggle", value: false },
      { key: "totalRecords", type: "number", value: 3, min: 0, max: 1000 },
      { key: "stateKey", type: "text", value: "" },
      { key: "stateStorage", type: "select", value: "local", choices: ["local", "session"] },
      { key: "density", type: "select", value: "comfortable", choices: ["compact", "comfortable", "spacious"] },
      { key: "stripedRows", type: "toggle", value: true },
      { key: "loading", type: "toggle", value: false },
      { key: "loadingRows", type: "number", value: 3, min: 1, max: 10 },
      { key: "scrollable", type: "toggle", value: false },
      { key: "scrollViewportHeight", type: "text", value: "18rem" },
      { key: "virtualScroll", type: "toggle", value: false },
      { key: "virtualRowHeight", type: "number", value: 0, min: 0, max: 120 },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "mobileLayout", type: "select", value: "stack", choices: ["stack", "scroll"] },
      { key: "exportFilename", type: "text", value: "people" },
      { key: "csvSeparator", type: "select", value: ",", choices: [",", ";", "\t"] },
      { key: "emptyMessage", type: "text", value: "No records found." },
      { key: "emptyFilterMessage", type: "text", value: "No rows match the filters." },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "paginator",
    title: "Paginator",
    tag: "any-paginator",
    description: "Page navigation with rows per page and reports; a compact previous / page status / next bar with the rows per page in a sheet in mobile mode.",
    model: "none",
    events: ["pageChange"],
    options: [
      { key: "page", type: "number", value: 1, min: 1, max: 100 },
      { key: "totalRecords", type: "number", value: 42, min: 0, max: 500 },
      { key: "rows", type: "number", value: 10, min: 1, max: 50 },
      { key: "rowsPerPageOptions", type: "json", value: [10, 20, 50] },
      { key: "showRowsPerPage", type: "toggle", value: true },
      { key: "showPageLinks", type: "toggle", value: true },
      { key: "maxPageLinks", type: "number", value: 5, min: 3, max: 9 },
      { key: "showCurrentPageReport", type: "toggle", value: true },
      { key: "currentPageReportTemplate", type: "text", value: "{first} to {last} of {totalRecords}" },
      { key: "pageStatusTemplate", type: "text", value: "Page {page} of {pageCount}" },
      { key: "rowsPerPageLabel", type: "text", value: "Rows per page" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "disabled", type: "toggle", value: false },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "virtual-scroller",
    title: "VirtualScroller",
    tag: "any-virtual-scroller",
    description: "Render large lists efficiently; momentum scrolling contained in the list and touch-sized rows in mobile mode.",
    model: "none",
    events: [],
    options: [
      { key: "itemCount", type: "number", value: 100, min: 20, max: 1000, step: 20, demo: true },
      { key: "items", type: "json", value: null },
      { key: "itemSize", type: "number", value: 32, min: 24, max: 56 },
      {
        key: "scrollerHeight",
        type: "select",
        value: "180px",
        choices: ["140px", "180px", "240px"],
      },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "badge",
    title: "Badge",
    tag: "any-badge",
    description: "Small status indicator; larger and legible in mobile mode.",
    model: "none",
    events: [],
    options: [
      { key: "value", type: "text", value: "New" },
      {
        key: "severity",
        type: "select",
        value: "success",
        choices: ["", "success", "info", "warning", "danger", "secondary"],
      },
      { key: "size", type: "select", value: "", choices: ["", "large", "xlarge"] },
      { key: "dot", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "tag",
    title: "Tag",
    tag: "any-tag",
    description: "Status and category labels; larger text in mobile mode.",
    model: "none",
    events: [],
    options: [
      { key: "value", type: "text", value: "Paid" },
      {
        key: "severity",
        type: "select",
        value: "success",
        choices: ["primary", "secondary", "success", "info", "warn", "danger", "contrast"],
      },
      { key: "rounded", type: "toggle", value: false },
      { key: "icon", type: "text", value: "fa-solid:check" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "message",
    title: "Message",
    tag: "any-message",
    description: "Inline notes in every severity, closable or timed; touch-sized close button in mobile mode.",
    model: "none",
    events: ["visibleChange", "aOnClose"],
    options: [
      { key: "text", type: "text", value: "Your trial ends in 3 days." },
      {
        key: "severity",
        type: "select",
        value: "warning",
        choices: ["success", "info", "warning", "error", "secondary", "contrast"],
      },
      { key: "closable", type: "toggle", value: true },
      { key: "visible", type: "toggle", value: true },
      { key: "life", type: "number", value: 0, min: 0, max: 20000 },
      { key: "showIcon", type: "toggle", value: true },
      { key: "icon", type: "text", value: "" },
      { key: "closeAriaLabel", type: "text", value: "Close" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "chip",
    title: "Chip",
    tag: "any-chip",
    description: "Compact value with an optional remove action; touch-sized remove button in mobile mode.",
    model: "none",
    events: ["aOnRemove"],
    options: [
      { key: "label", type: "text", value: "Ada Lovelace" },
      { key: "icon", type: "text", value: "fa-solid:user" },
      { key: "image", type: "text", value: "" },
      { key: "imageAlt", type: "text", value: "" },
      { key: "removable", type: "toggle", value: true },
      { key: "removeIcon", type: "text", value: "fa-solid:times-circle" },
      { key: "removeAriaLabel", type: "text", value: "" },
      { key: "disabled", type: "toggle", value: false },
      { key: "anyTabIndex", type: "number", value: 0, min: -1, max: 5 },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "unstyled", type: "toggle", value: false },
      { key: "styleClass", type: "text", value: "" },
      { key: "anyStyle", type: "json", value: null },
      { key: "pt", type: "json", value: null },
    ],
  },
  {
    id: "ripple-effect",
    title: "RippleEffect",
    tag: "any-ripple-effect",
    description: "Material style ink for any host element; never fires during a touch scroll, held under a finger in mobile mode.",
    model: "none",
    // the ripple emits no events: the preview logs the host click
    events: [],
    options: [
      { key: "type", type: "select", value: "bounded", choices: ["bounded", "unbounded"] },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
    {
    id: "dialog",
    title: "Dialog",
    tag: "any-dialog",
    description: "Modal dialog with focus trap, Escape and focus restore.",
    model: "none",
    events: ["visibleChange"],
    options: [
      { key: "header", type: "text", value: "Edit profile" },
      { key: "visible", type: "toggle", value: false },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "mobilePresentation", type: "select", value: "sheet", choices: ["sheet", "fullscreen"] },
    ],
  },
  {
    id: "drawer",
    title: "Drawer",
    tag: "any-drawer",
    description: "Side panel with modal focus management and dismissal.",
    model: "none",
    events: ["visibleChange"],
    options: [
      { key: "header", type: "text", value: "Filters" },
      { key: "position", type: "select", value: "right", choices: ["left", "right", "top", "bottom"] },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "tooltip",
    title: "Tooltip",
    tag: "any-tooltip",
    description: "Contextual help on hover or focus; tap or long press in mobile mode.",
    model: "none",
    events: [],
    options: [
      { key: "content", type: "text", value: "Helpful text" },
      { key: "position", type: "select", value: "top", choices: ["top", "bottom", "left", "right"] },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "popover",
    title: "Popover",
    tag: "any-popover",
    description: "Click-driven anchored panel with outside dismissal; a bottom sheet in mobile mode.",
    model: "none",
    events: ["visibleChange"],
    options: [
      { key: "position", type: "select", value: "bottom", choices: ["top", "right", "bottom", "left"] },
      { key: "header", type: "text", value: "Details" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "menu",
    title: "Menu",
    tag: "any-menu",
    description: "Nested command menu with keyboard navigation; drill-down submenus in mobile mode.",
    model: "none",
    events: ["aOnItemSelect"],
    options: [
      { key: "items", type: "json", value: [{ label: "New file" }, { label: "Open recent", items: [{ label: "Project A" }] }, { separator: true }, { label: "Settings" }] },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "menubar",
    title: "Menubar",
    tag: "any-menubar",
    description: "Horizontal application menubar with submenus; a menu button and a bottom sheet in mobile mode.",
    model: "none",
    events: ["aOnItemSelect"],
    options: [
      { key: "items", type: "json", value: [{ label: "File", items: [{ label: "New" }, { label: "Open" }] }, { label: "Edit" }, { label: "Help" }] },
      { key: "header", type: "text", value: "Menu" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "breadcrumb",
    title: "Breadcrumb",
    tag: "any-breadcrumb",
    description: "Current location trail with current-page semantics; one line with the middle items in an overflow sheet in mobile mode.",
    model: "none",
    events: ["aOnItemSelect"],
    options: [
      { key: "items", type: "json", value: [{ label: "Home", url: "/" }, { label: "Components" }, { label: "Navigation" }, { label: "Breadcrumb" }] },
      { key: "separator", type: "text", value: "/" },
      { key: "overflowLabel", type: "text", value: "More pages" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "contextmenu",
    title: "ContextMenu",
    tag: "any-contextmenu",
    description: "Menu opened at the pointer or with Shift+F10; a long press opens an action sheet in mobile mode.",
    model: "none",
    events: ["aOnItemSelect"],
    options: [
      { key: "items", type: "json", value: [{ label: "Copy" }, { label: "Paste" }, { separator: true }, { label: "Delete" }] },
      { key: "header", type: "text", value: "Actions" },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
    ],
  },
  {
    id: "toast",
    title: "Toast",
    tag: "any-toast",
    description: "Queued notifications from the shared toast store; full-width messages with swipe to dismiss in mobile mode.",
    model: "none",
    events: [],
    options: [
      { key: "position", type: "select", value: "bottom-right", choices: ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"] },
      { key: "deviceMode", type: "select", value: "auto", choices: ["auto", "mobile", "desktop"] },
      { key: "mobileStackLimit", type: "number", value: 3, min: 1, max: 6 },
    ],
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

const DEMO_DATA_OPTIONS = {
  dropdown: FRAMEWORK_OPTIONS,
  listbox: CITY_OPTIONS,
  multiselect: LANGUAGE_OPTIONS,
};

const SKIP_API_PROPS = new Set([
  "externalStyles",
  "options",
  "items",
  // These defaults are generated source expressions, not values; let the
  // component create them.
  "inputId",
  "name",
]);

const uniqueValues = (prop) => [...new Set(prop.values || [])];

const optionType = (prop) => {
  const type = prop.type || "any";
  if (type === "boolean") {
    return "toggle";
  }
  if (type === "number") {
    return "number";
  }
  if (
    /any|object|\[\]|Array|Record|CSSStyleSheet|PassThrough/i.test(type) ||
    prop.name === "pt"
  ) {
    return "json";
  }
  const values = uniqueValues(prop);
  if (values.length > 1 && values.length <= 12) {
    return "select";
  }
  return "text";
};

const parseDefault = (prop) => {
  const raw = prop.default;
  if (raw == null || raw === "null" || raw === "undefined") {
    return null;
  }
  if (raw === "true") {
    return true;
  }
  if (raw === "false") {
    return false;
  }
  if (/^-?\d+(\.\d+)?$/.test(raw)) {
    return Number(raw);
  }
  if (raw.startsWith("{") || raw.startsWith("[")) {
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }
  return raw.replace(/^["']|["']$/g, "");
};

const optionFromProp = (prop) => ({
  key: prop.name,
  type: optionType(prop),
  value: parseDefault(prop),
  ...(uniqueValues(prop).length > 1
    ? { choices: uniqueValues(prop) }
    : {}),
});

/**
 * Curated options plus every public component prop that is not already
 * covered. Props that the playground drives through the model (`value` /
 * `checked`) and complex data props provided by the demo are skipped.
 */
export const optionsFor = (section) => {
  const curated = section.options || [];
  const covered = new Set(curated.map((option) => option.key));
  const modelKey =
    section.model === "value"
      ? "value"
      : section.model === "checked"
        ? "checked"
        : null;
  const api = COMPONENT_API[section.tag]?.props || [];
  const dataOptions = DEMO_DATA_OPTIONS[section.id];
  return [
    ...curated,
    ...(dataOptions && !covered.has("options")
      ? [{ key: "options", type: "json", value: dataOptions, curated: true }]
      : []),
    ...api
      .filter(
        (prop) =>
          !covered.has(prop.name) &&
          !SKIP_API_PROPS.has(prop.name) &&
          prop.name !== modelKey
      )
      .map(optionFromProp),
  ];
};

export const eventsFor = (section) => {
  const curated = section.events || [];
  const api = COMPONENT_API[section.tag]?.events || [];
  return [...new Set([...curated, ...api])];
};

export const parseOptionValue = (option, raw) => {
  if (option.type === "number") {
    return raw === "" ? null : Number(raw);
  }
  if (option.type === "json") {
    if (raw === "") {
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }
  return raw;
};

export const formatOptionValue = (option, value) => {
  if (option.type === "json") {
    try {
      return JSON.stringify(value ?? null);
    } catch {
      return "";
    }
  }
  return value == null ? "" : String(value);
};

export const defaultConfig = () => {
  const config = {};
  for (const section of SECTIONS) {
    config[section.id] = {};
    for (const option of optionsFor(section)) {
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

// Merge the generated component API into the sections once. Options written
// above are marked `curated`: the playground passes them from the start, while
// the generated ones are passed only after the user changes them.
// `deviceMode` starts empty ("inherit"), so the global device switch applies.
for (const section of SECTIONS) {
  for (const option of section.options) {
    option.curated = true;
    if (option.key === "deviceMode") {
      option.value = "";
      option.inherit = true;
      option.choices = ["", "auto", "mobile", "desktop"];
    }
  }
  section.options = optionsFor(section);
  section.events = eventsFor(section);
}
