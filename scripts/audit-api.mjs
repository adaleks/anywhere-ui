// API audit (#380): the public API of every `any-*` component, read from
// `packages/core/src/doc/docs.json`, checked against the conventions that 1.0.0
// freezes.
//
//   npm run audit:api                  rules only (CI)
//   npm run audit:api -- --inventory   also prints every prop, event, method and part
//   npm run audit:api -- --known       also lists the accepted exceptions
//
// Every rule fails on a new violation. The violations that existed when the rule
// was written are listed in KNOWN with the issue that resolves them; an entry that
// no longer violates fails too ("stale"), so the list only shrinks. When an issue
// renames or removes a member, delete its KNOWN entries in the same PR.
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const docs = JSON.parse(readFileSync("packages/core/src/doc/docs.json", "utf8"));
const components = docs.components.filter((component) => component.tag.startsWith("any-"));
const short = (component) => component.tag.slice(4);
const source = (component) => readFileSync(`packages/core/${component.filePath.replace(/^\.\//, "")}`, "utf8");
const hasProp = (component, name) => component.props.some((prop) => prop.name === name);

// ------------------------------------------------------------------ conventions

/** Props every component has (styling, Pass Through, mobile mode). */
const SHARED_PROPS = ["anyStyle", "styleClass", "pt", "unstyled", "externalStyles", "deviceMode"];
/** Props every form control has, next to `value` or `checked` (AGENTS.md polish rules). */
const FORM_PROPS = ["name", "disabled", "readonly", "required", "invalid", "helperText"];
/** Names that mean the same as a preferred name used elsewhere. */
const SYNONYMS = {
  isOpened: "visible",
  ariaLabeledBy: "ariaLabelledBy",
  anyAriaRequired: "required",
  noDataText: "emptyMessage",
};
/** Methods that open or close a surface use open / close / toggle. */
const SURFACE_VERBS = ["show", "hide"];
/** A method that only moves the focus into the component is `setFocus()`. */
const FOCUS_METHOD = "setFocus";
/** A method that returns the inner native element. */
const ELEMENT_GETTER = "getNativeElement";
/** `<prop>Change` for state, `aOn<Action>` for everything else (#381). */
const EVENT_NAME = /^(?:[a-z][A-Za-z]*Change|aOn[A-Z][A-Za-z]*)$/;
/** Shadow parts are named after the Pass Through sections: camelCase, no `any-` prefix (#382). */
const PART_NAME = /^[a-z][A-Za-z0-9]*$/;

// Host members a prop or method must not shadow (AGENTS.md: Stencil proxies members
// onto the host). jsdom's HTMLElement, plus members jsdom does not implement yet.
// `aria*` props are allowed: they are meant to set the same ARIA attribute.
const dom = new JSDOM("");
const HOST_MEMBERS = new Set([
  "popover", "inert", "part", "slot", "translate", "enterKeyHint", "inputMode", "autofocus", "nonce",
  "showPopover", "hidePopover", "togglePopover", "role", "spellcheck", "autocapitalize", "autocorrect", "writingSuggestions",
]);
for (let proto = dom.window.HTMLElement.prototype; proto; proto = Object.getPrototypeOf(proto)) {
  for (const name of Object.getOwnPropertyNames(proto)) HOST_MEMBERS.add(name);
}
for (const name of Object.getOwnPropertyNames(Object.prototype)) HOST_MEMBERS.add(name);
HOST_MEMBERS.delete("constructor");

// The old event names #381 renamed: still emitted after the new name (the value), with the
// same detail, until 1.0.0 removes them (#386). The only names outside the convention; the
// migration guide lists them.
const DEPRECATED_EVENTS = {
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

// ------------------------------------------------------------------ accepted exceptions

// Decisions of the API audit (#380): #394 renames (old names deprecated until 1.0.0)
// and adds the shared props, #395 completes the form controls, #340 makes the inputs
// form-associated, #381 / #382 settle events and parts.
const accepted = "accepted";
const KNOWN = {
  documented: {
    "button::any-ink": "#382", "dropdown::any-ink": "#382", "input-number::any-inputtext": "#382",
    "listbox::any-checkbox-box-highlight": "#382", "listbox::any-ink": "#382", "multiselect::any-ink": "#382",
    "tab-view::any-ink": "#382",
  },
  // parts the template renders (`part={classNames("x", ...)}`) without a `@part` line,
  // so the readme, docs.json and the API tables do not list them
  "parts-rendered": Object.fromEntries([
    ["confirm-dialog", "root actions"],
    ["data-table", "filterMenuButton filterMenu toolbar columnChooserButton sortButton filterButton columnChooser row selection cell headerCell headerContent sortIcon footer footerCell loading empty root container table header selectAll filter body paginator"],
    ["date-picker", "header navButton title table weekHeader weekday weekNumber day monthButton yearButton group panel presets presetButton groups time timeSelect footer todayButton clearButton footerContent root input helper inline"],
    ["dropdown", "root label trigger panel"],
    ["input-text", "inputHolder"],
    ["multiselect", "root label trigger panel"],
    ["virtual-scroller", "root header scroller content footer"],
  ].flatMap(([tag, parts]) => parts.split(" ").map((part) => [`${tag}::${part}`, "#382"]))),
  // TabPanel and BadgeOverlay are styled through their parent
  "shared-props": {
    "badge-overlay.anyStyle": accepted, "badge-overlay.externalStyles": accepted, "badge-overlay.pt": accepted,
    "badge-overlay.unstyled": accepted, "badge-overlay.deviceMode": accepted,
    "input-text.anyStyle": "#394", "input-text.styleClass": "#394", "input-text.externalStyles": "#394",
    "input-textarea.anyStyle": "#394", "input-textarea.styleClass": "#394", "input-textarea.externalStyles": "#394",
    "input-number.externalStyles": "#394",
    "overlay.anyStyle": "#394", "overlay.styleClass": "#394",
    "radio-group.anyStyle": "#394", "radio-group.styleClass": "#394", "radio-group.externalStyles": "#394",
    "tab-panel.anyStyle": accepted, "tab-panel.styleClass": accepted, "tab-panel.pt": accepted,
    "tab-panel.unstyled": accepted, "tab-panel.externalStyles": accepted, "tab-panel.deviceMode": accepted,
    "dropdown.styleClass": "#394", "listbox.styleClass": "#394", "multiselect.styleClass": "#394",
    "ripple-effect.styleClass": "#394", "toast.styleClass": "#394",
    "virtual-scroller.externalStyles": "#394",
  },
  "form-control": {
    "date-picker.name": "#395", "date-picker.formAssociated": "#395",
    "input-text.formAssociated": "#340", "input-number.formAssociated": "#340", "input-textarea.formAssociated": "#340",
    "listbox.required": "#395", "listbox.invalid": "#395", "listbox.helperText": "#395",
    "radio-button.readonly": "#395", "radio-button.formAssociated": "#395",
    "radio-group.disabled": "#395", "radio-group.readonly": "#395", "radio-group.required": "#395",
    "radio-group.invalid": "#395", "radio-group.helperText": "#395",
  },
  "host-members": {
    // they deliberately pass the native attribute of the same name on to the textarea
    "input-textarea.autocapitalize": accepted, "input-textarea.spellcheck": accepted,
  },
  synonyms: {
    "dropdown.isOpened": "#394", "multiselect.isOpened": "#394", "input-switch.ariaLabeledBy": "#394",
    "input-text.anyAriaRequired": "#394", "input-number.anyAriaRequired": "#394",
    "virtual-scroller.noDataText": "#394",
  },
  "surface-verbs": {
    "date-picker.show": "#394", "date-picker.hide": "#394", "popover.show": "#394",
    "tooltip.show": "#394", "tooltip.hide": "#394",
  },
  "focus-method": {
    "checkbox.inputFocus": "#394", "listbox.setListFocus": "#394", "listbox.setFilterInputFocus": "#394",
    "menu.focusFirst": "#394",
  },
  "element-getter": {
    "button.getButtonRef": "#394", "input-text.getInputRef": "#394", "input-textarea.getInputElement": "#394",
  },
  "event-names": {},
  "event-composed": {},
  "event-detail": {},
  "part-names": {},
};

// ------------------------------------------------------------------ rules

const violations = []; // { rule, key, message }
const report = (rule, key, message) => violations.push({ rule, key, message });

for (const component of components) {
  const name = short(component);
  const code = source(component);

  for (const prop of component.props) {
    if (!prop.docs.trim()) report("documented", `${name}.${prop.name}`, "prop has no JSDoc");
  }
  for (const event of component.events) {
    if (!event.docs.trim()) report("documented", `${name}.${event.event}`, "event has no JSDoc");
  }
  for (const method of component.methods) {
    if (!method.docs.trim()) report("documented", `${name}.${method.name}()`, "method has no JSDoc");
  }
  for (const part of component.parts) {
    if (!part.docs.trim()) report("documented", `${name}::${part.name}`, "part has no @part description");
  }
  const documentedParts = new Set(component.parts.map((part) => part.name));
  const renderedParts = new Set(
    [...code.matchAll(/part=\{classNames\(\s*"([^"]+)"(?:,\s*"([^"]+)")?/g)].flatMap((match) => match.slice(1).filter(Boolean))
  );
  for (const part of renderedParts) {
    if (!documentedParts.has(part)) report("parts-rendered", `${name}::${part}`, "rendered part without a @part line");
  }

  for (const shared of SHARED_PROPS) {
    if (!hasProp(component, shared)) report("shared-props", `${name}.${shared}`, `missing the shared prop ${shared}`);
  }

  const formAssociated = /formAssociated:\s*true/.test(code);
  const formControl = formAssociated || (hasProp(component, "name") && (hasProp(component, "value") || hasProp(component, "checked")))
    || ["date-picker", "radio-button", "input-text", "input-number", "input-textarea"].includes(name);
  if (formControl) {
    for (const prop of FORM_PROPS) {
      if (!hasProp(component, prop)) report("form-control", `${name}.${prop}`, `form control without ${prop}`);
    }
    if (!formAssociated) report("form-control", `${name}.formAssociated`, "form control is not formAssociated");
  }

  for (const member of [...component.props.map((prop) => prop.name), ...component.methods.map((method) => method.name)]) {
    if (/^aria[A-Z]/.test(member)) continue;
    if (HOST_MEMBERS.has(member)) report("host-members", `${name}.${member}`, "shadows a member of the host element");
    if (/^on[A-Z]/.test(member)) report("host-members", `${name}.${member}`, "starts with on (read as an event listener by the React wrappers)");
  }

  for (const prop of component.props) {
    if (SYNONYMS[prop.name]) report("synonyms", `${name}.${prop.name}`, `use ${SYNONYMS[prop.name]}, as the other components do`);
  }

  for (const method of component.methods) {
    if (SURFACE_VERBS.includes(method.name) && name !== "toast") {
      report("surface-verbs", `${name}.${method.name}`, "open / close / toggle a surface (toast.show() adds a message)");
    }
    if (/focus/i.test(method.name) && method.name !== FOCUS_METHOD) {
      report("focus-method", `${name}.${method.name}`, `name a focus method ${FOCUS_METHOD}()`);
    }
    if (/^get\w*(Ref|Element)$/.test(method.name) && method.name !== ELEMENT_GETTER) {
      report("element-getter", `${name}.${method.name}`, `name the element getter ${ELEMENT_GETTER}()`);
    }
  }

  for (const event of component.events) {
    const replacement = DEPRECATED_EVENTS[name]?.[event.event];
    if (!replacement && !EVENT_NAME.test(event.event)) report("event-names", `${name}.${event.event}`, "event outside the convention (#381)");
    if (replacement) {
      const target = component.events.find((other) => other.event === replacement);
      if (event.deprecation === undefined) report("event-alias", `${name}.${event.event}`, "deprecated alias without a @deprecated JSDoc tag");
      if (!target) report("event-alias", `${name}.${event.event}`, `deprecated alias of ${replacement}, which the component does not emit`);
      else if (target.detail !== event.detail) report("event-alias", `${name}.${event.event}`, `detail differs from ${replacement}`);
    }
    // a typed detail; `any` only where it mirrors a `value` prop that is `any` itself
    const mirrorsValue = event.event === "valueChange" && component.props.some((prop) => prop.name === "value" && prop.type === "any");
    if (/^any$/.test(event.detail.trim()) && !mirrorsValue) report("event-detail", `${name}.${event.event}`, "detail typed as any: export an interface for it");
    if (!event.bubbles || !event.composed) {
      report("event-composed", `${name}.${event.event}`, `event is ${event.bubbles ? "" : "not bubbling, "}${event.composed ? "" : "not composed"}`.replace(/, $/, ""));
    }
  }

  for (const part of component.parts) {
    if (!PART_NAME.test(part.name)) report("part-names", `${name}::${part.name}`, "part outside the Pass Through naming (#382)");
  }
}

for (const [name, renames] of Object.entries(DEPRECATED_EVENTS)) {
  const component = components.find((candidate) => short(candidate) === name);
  for (const old of Object.keys(renames)) {
    if (!component?.events.some((event) => event.event === old)) report("event-alias", `${name}.${old}`, "listed in DEPRECATED_EVENTS but not emitted: remove it");
  }
}

// containComponentEvents() (utils/events.ts) stops the events of the any-* components a
// component renders for itself by name: the list must hold every event there is.
const eventsSource = readFileSync("packages/core/src/utils/events.ts", "utf8");
const boundary = new Set(
  [...(eventsSource.match(/COMPONENT_EVENTS[^=]*=\s*\[([\s\S]*?)\];/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((match) => match[1])
);
const emitted = new Set(components.flatMap((component) => component.events.map((event) => event.event)));
for (const event of emitted) {
  if (!boundary.has(event)) report("event-boundary", event, "missing from COMPONENT_EVENTS in utils/events.ts");
}
for (const event of boundary) {
  if (!emitted.has(event)) report("event-boundary", event, "listed in COMPONENT_EVENTS but no component emits it");
}

// ------------------------------------------------------------------ result

// part-names starts as a report: #382 decides its exceptions (or fixes them), until
// then every current violation counts as known.
const REPORT_ONLY = new Set(["part-names"]);
const found = new Set(violations.map((violation) => `${violation.rule}|${violation.key}`));
const failures = violations.filter((violation) => !REPORT_ONLY.has(violation.rule) && !KNOWN[violation.rule]?.[violation.key]);
const stale = Object.entries(KNOWN).flatMap(([rule, entries]) =>
  Object.keys(entries).filter((key) => !found.has(`${rule}|${key}`)).map((key) => `${rule}: ${key}`)
);
const known = violations.filter((violation) => REPORT_ONLY.has(violation.rule) || KNOWN[violation.rule]?.[violation.key]);

const args = new Set(process.argv.slice(2));
if (args.has("--inventory")) {
  for (const component of components) {
    console.log(`\n## ${component.tag}`);
    console.log(`props:   ${component.props.map((prop) => `${prop.name}${prop.mutable ? "*" : ""}`).join(", ") || "-"}`);
    console.log(`events:  ${component.events.map((event) => `${event.event}<${event.detail}>`).join(", ") || "-"}`);
    console.log(`methods: ${component.methods.map((method) => method.signature).join(", ") || "-"}`);
    console.log(`parts:   ${component.parts.map((part) => part.name).join(", ") || "-"}`);
  }
  console.log("\n(* = mutable prop)");
}
if (args.has("--known")) {
  const byRule = Object.groupBy(known, (violation) => violation.rule);
  for (const [rule, list] of Object.entries(byRule)) {
    console.log(`\n${rule} (${list.length}):`);
    for (const violation of list) console.log(`  ${violation.key}: ${violation.message}${KNOWN[rule]?.[violation.key] ? ` [${KNOWN[rule][violation.key]}]` : ""}`);
  }
}

if (failures.length || stale.length) {
  console.error("[api] The public API breaks a convention (see scripts/audit-api.mjs):");
  for (const failure of failures) console.error(`  ✗ ${failure.rule}: ${failure.key}: ${failure.message}`);
  for (const entry of stale) console.error(`  ✗ stale exception, remove it from KNOWN: ${entry}`);
  process.exit(1);
}

const counts = Object.entries(Object.groupBy(known, (violation) => violation.rule))
  .map(([rule, list]) => `${rule} ${list.length}`)
  .join(", ");
const members = components.reduce((sum, component) => sum + component.props.length + component.events.length + component.methods.length + component.parts.length, 0);
console.log(`[api] OK: ${components.length} components, ${members} public members; known exceptions: ${counts || "none"}`);
