/**
 * The AnywhereUI playground shell, shared by every framework chapter.
 *
 * The shell (layout, option controls, event log, state inspector) is written
 * once in plain DOM. Each chapter only provides an adapter that renders the
 * preview tree (see previews.js) through its own binding, so whatever differs
 * between chapters comes from the binding or the component.
 *
 * State handling follows what a correct application does: props the component
 * changes itself (`mutable` in the API: value, checked, visible,
 * activeIndex, selection, …) are mirrored from the element before every render,
 * so a framework that re-applies props on each render (React) passes the
 * element's own value back instead of resetting it. An edit in the inspector
 * is the only thing that pushes a new value into such a prop.
 *
 * Adapter: { mount(host, { report }) => { update(nodes), unmount() }, setDeviceMode(mode) }
 * `setDeviceMode` comes from the build the chapter loads its components from
 * (custom elements or the lazy loader), since each build keeps its own config.
 */
import { COMPONENT_API, COMPONENT_META } from "./component-api.js";
import { previewFor } from "./previews.js";
import {
  SECTIONS,
  formatOptionValue,
  labelOf,
  labelsOf,
  parseOptionValue,
} from "./sections.js";

export const FRAMEWORKS = [
  { id: "vanilla", label: "Vanilla", binding: "@anywhere-ui/core", port: 3101 },
  {
    id: "react",
    label: "React",
    binding: "@anywhere-ui/react",
    port: 3102,
    // `?native`: the plain <any-*> tags in React 19, without the wrappers
    variants: [
      { query: "", label: "Wrappers" },
      { query: "native", label: "Native tags" },
    ],
  },
  { id: "vue", label: "Vue", binding: "@anywhere-ui/vue", port: 3103 },
  {
    id: "angular",
    label: "Angular",
    binding: "@anywhere-ui/angular",
    port: 3104,
    // `?ngmodule`: the same playground bootstrapped through AnywhereUiModule
    variants: [
      { query: "", label: "Standalone" },
      { query: "ngmodule", label: "NgModule" },
    ],
  },
  { id: "svelte", label: "Svelte", binding: "@anywhere-ui/svelte", port: 3105 },
];

export const THEMES = [
  ["", "Violet light"],
  ["anywhere-default-dark-violet", "Violet dark"],
  ["anywhere-default-light-purple", "Purple light"],
  ["anywhere-default-dark-purple", "Purple dark"],
  ["bootstrap4-light-blue", "Bootstrap light blue"],
  ["bootstrap4-light-purple", "Bootstrap light purple"],
  ["bootstrap4-dark-blue", "Bootstrap dark blue"],
  ["bootstrap4-dark-purple", "Bootstrap dark purple"],
  // the kit themes (#459): shape, density, type and elevation change with the colors
  ["anywhere-haven-light", "Haven light"],
  ["anywhere-haven-dark", "Haven dark"],
  ["anywhere-ledger-light", "Ledger light"],
  ["anywhere-ledger-dark", "Ledger dark"],
  ["anywhere-poster-light", "Poster light"],
  ["anywhere-poster-dark", "Poster dark"],
  ["anywhere-atelier-light", "Atelier light"],
  ["anywhere-atelier-dark", "Atelier dark"],
];

const WIDTHS = [
  ["", "Full"],
  ["768", "Tablet · 768"],
  ["412", "Phone · 412"],
  ["320", "Narrow · 320"],
];

const STYLE_KEYS = new Set(["styleClass", "anyStyle", "pt", "unstyled", "externalStyles"]);
const MOBILE_KEYS = new Set(["deviceMode", "header", "mobilePresentation", "closeLabel", "doneLabel"]);
const CATEGORY_ORDER = ["Form", "Button", "Data", "Panel", "Overlay", "Navigation", "Messages", "Misc", "Ripple"];
const LOG_LIMIT = 200;
const STORE_KEY = "anyPlayground";

// ---------------------------------------------------------------- helpers

const el = (tag, attrs = {}, ...children) => {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === "class") element.className = value;
    else if (key === "text") element.textContent = value;
    else if (key.startsWith("on")) element.addEventListener(key.slice(2), value);
    else if (key in element && typeof value !== "string") element[key] = value;
    else element.setAttribute(key, value === true ? "" : value);
  }
  element.append(...children.flat().filter((child) => child != null && child !== false));
  return element;
};

/** JSON-ish text for any value: dates, DOM nodes, cycles and functions are safe. */
export const formatValue = (value, limit = 400) => {
  if (value === undefined) return "undefined";
  const seen = new WeakSet();
  let text;
  try {
    text = JSON.stringify(value, function (key, current) {
      const raw = this[key];
      if (raw instanceof Date) return `Date(${Number.isNaN(raw.getTime()) ? "invalid" : raw.toISOString()})`;
      if (typeof current === "function") return "ƒ()";
      if (typeof Node !== "undefined" && current instanceof Node) return `<${current.nodeName.toLowerCase()}>`;
      if (typeof Event !== "undefined" && current instanceof Event) return `${current.type} event`;
      if (current && typeof current === "object") {
        if (seen.has(current)) return "[circular]";
        seen.add(current);
      }
      return current;
    });
  } catch {
    text = String(value);
  }
  if (text === undefined) text = String(value);
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
};

const sameValue = (a, b) => a === b || formatValue(a, 5000) === formatValue(b, 5000);

const loadStore = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
  } catch {
    return {};
  }
};

const saveStore = (patch) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...loadStore(), ...patch }));
  } catch {
    // storage may be unavailable (private mode); the playground still works
  }
};

const apiOf = (tag) => COMPONENT_API[tag] ?? { props: [], events: [] };
const propNames = (tag) => new Set(apiOf(tag).props.map((prop) => prop.name));
const mutableNames = (tag) =>
  new Set(apiOf(tag).props.filter((prop) => prop.mutable).map((prop) => prop.name));
const modelKey = (section) =>
  section.model === "value" ? "value" : section.model === "checked" ? "checked" : null;

/** Walks the preview tree and returns the first node with the given tag. */
const findNode = (nodes, tag) => {
  for (const node of nodes) {
    if (!node || typeof node === "string") continue;
    if (node.tag === tag) return node;
    const found = findNode(node.children ?? [], tag);
    if (found) return found;
  }
  return null;
};

const frameworkHref = (framework, sectionId) => {
  const devPort = FRAMEWORKS.some((item) => String(item.port) === location.port);
  if (devPort) return `${location.protocol}//${location.hostname}:${framework.port}/#${sectionId}`;
  return `../${framework.id}/#${sectionId}`;
};

// ---------------------------------------------------------------- shell

export function createPlayground({ root, framework, adapter, version, variant }) {
  const current = FRAMEWORKS.find((item) => item.id === framework) ?? FRAMEWORKS[0];
  const store = loadStore();
  document.documentElement.setAttribute("data-framework", current.id);

  // Per-section state: option values, the options the user changed, the
  // values mirrored from the element and the event log.
  const sections = new Map(
    SECTIONS.map((section) => {
      const config = {};
      for (const option of section.options) config[option.key] = option.value;
      const key = modelKey(section);
      if (key) config[key] = section.initial;
      return [section.id, { section, config, touched: new Set(), log: [] }];
    })
  );

  let active = null;
  let handle = null;
  let rootElement = null;
  let lastTree = [];
  let pending = new Set();
  let renderQueued = false;
  let controlUpdaters = new Map();
  let logFilter = "";

  // ------------------------------------------------------------ layout

  const brand = el(
    "a",
    { class: "pg-brand", href: "../" },
    el("span", { class: "pg-brand-mark", text: "ANY" }),
    el("span", { class: "pg-brand-name" }, "ANYWHERE", el("b", { text: "UI" })),
    el("span", { class: "pg-brand-sub", text: "Playground" })
  );

  const frameworkTabs = el("nav", { class: "pg-frameworks", "aria-label": "Framework" });
  const themeSelect = el(
    "select",
    { "aria-label": "Theme" },
    THEMES.map(([value, label]) => el("option", { value, text: label }))
  );
  const deviceSelect = el(
    "select",
    { "aria-label": "Device mode" },
    [
      ["auto", "Auto (default)"],
      ["desktop", "Desktop"],
      ["mobile", "Mobile"],
    ].map(([value, label]) => el("option", { value, text: label }))
  );
  // The ways a binding can be set up (React wrappers / native tags, Angular
  // standalone / NgModule): each one is the same app opened with its query.
  const variants = current.variants ?? [];
  const params = new URLSearchParams(location.search);
  const activeVariant =
    variants.find((item) => item.query && params.has(item.query)) ?? variants[0];
  const variantSelect = variants.length
    ? el(
        "select",
        {
          "aria-label": "Binding",
          onchange: (event) => {
            const query = event.target.value;
            location.href = `${location.pathname}${query ? `?${query}` : ""}${location.hash}`;
          },
        },
        variants.map((item) =>
          el("option", {
            value: item.query,
            text: item.label,
            selected: item === activeVariant ? true : null,
          })
        )
      )
    : null;
  const widthSelect = el(
    "select",
    { "aria-label": "Preview width" },
    WIDTHS.map(([value, label]) => el("option", { value, text: label }))
  );
  const menuToggle = el("button", {
    class: "pg-icon-button pg-menu-toggle",
    type: "button",
    "aria-label": "Components",
    text: "☰",
    onclick: () => shell.classList.toggle("pg-nav-open"),
  });

  const topbar = el(
    "header",
    { class: "pg-topbar" },
    menuToggle,
    brand,
    frameworkTabs,
    el(
      "div",
      { class: "pg-toolbar" },
      variantSelect &&
        el("label", { class: "pg-select" }, el("span", { text: "Binding" }), variantSelect),
      el("label", { class: "pg-select" }, el("span", { text: "Theme" }), themeSelect),
      el("label", { class: "pg-select" }, el("span", { text: "Device" }), deviceSelect),
      el("label", { class: "pg-select" }, el("span", { text: "Width" }), widthSelect),
      el("span", {
        class: "pg-version",
        // the Binding select already names the variant
        text: !activeVariant && variant ? `v${version} · ${variant}` : `v${version}`,
      })
    )
  );

  const search = el("input", {
    class: "pg-search",
    type: "search",
    placeholder: "Search components",
    "aria-label": "Search components",
  });
  const navList = el("div", { class: "pg-nav-list" });
  const sidebar = el("nav", { class: "pg-sidebar", "aria-label": "Components" }, search, navList);

  const stageTitle = el("div", { class: "pg-stage-head" });
  const previewHost = el("div", { class: "preview-inner pg-preview" });
  const frame = el("div", { class: "pg-frame" }, previewHost);
  const stateLine = el("div", { class: "state-line" });
  const stage = el(
    "div",
    { class: "pg-stage" },
    stageTitle,
    el("div", { class: "pg-canvas" }, frame),
    stateLine
  );

  const tabs = {
    props: el("button", { type: "button", class: "pg-tab", role: "tab", text: "Props" }),
    events: el("button", { type: "button", class: "pg-tab", role: "tab" }),
    state: el("button", { type: "button", class: "pg-tab", role: "tab" }),
  };
  const panes = {
    props: el("div", { class: "pg-pane controls", role: "tabpanel" }),
    events: el("div", { class: "pg-pane debug", role: "tabpanel" }),
    state: el("div", { class: "pg-pane pg-state", role: "tabpanel" }),
  };
  const inspector = el(
    "aside",
    { class: "pg-inspector panel" },
    el("div", { class: "pg-tabs", role: "tablist" }, Object.values(tabs)),
    Object.values(panes)
  );

  const workspace = el("section", { class: "pg-workspace component" }, stage, inspector);
  const shell = el("div", { class: "pg-shell" }, topbar, sidebar, workspace);
  root.replaceChildren(shell);

  const selectTab = (name) => {
    for (const [key, tab] of Object.entries(tabs)) {
      const selected = key === name;
      tab.setAttribute("aria-selected", String(selected));
      tab.classList.toggle("active", selected);
      panes[key].hidden = !selected;
    }
    saveStore({ tab: name });
  };
  for (const [key, tab] of Object.entries(tabs)) tab.addEventListener("click", () => selectTab(key));

  // ------------------------------------------------------------ toolbar

  const applyTheme = (theme) => {
    if (theme) document.documentElement.setAttribute("data-theme", theme);
    else document.documentElement.removeAttribute("data-theme");
    // The chrome follows the theme's light or dark character.
    document.documentElement.setAttribute("data-chrome", theme.includes("dark") ? "dark" : "light");
    saveStore({ theme });
  };
  themeSelect.value = store.theme ?? "anywhere-default-dark-violet";
  applyTheme(themeSelect.value);
  themeSelect.addEventListener("change", () => applyTheme(themeSelect.value));

  const applyDevice = (mode) => {
    adapter.setDeviceMode(mode);
    saveStore({ device: mode });
  };
  deviceSelect.value = store.device ?? "auto";
  applyDevice(deviceSelect.value);
  deviceSelect.addEventListener("change", () => applyDevice(deviceSelect.value));

  const applyWidth = (width) => {
    frame.style.maxWidth = width ? `${width}px` : "";
    frame.classList.toggle("pg-frame-device", !!width);
    saveStore({ width });
  };
  widthSelect.value = store.width ?? "";
  applyWidth(widthSelect.value);
  widthSelect.addEventListener("change", () => applyWidth(widthSelect.value));

  // ------------------------------------------------------------ sidebar

  const navLinks = new Map();
  const groups = new Map();
  for (const section of SECTIONS) {
    const category = COMPONENT_META[section.id]?.category ?? "Misc";
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(section);
  }
  const orderedGroups = [...groups.entries()].sort(
    ([a], [b]) =>
      (CATEGORY_ORDER.indexOf(a) + 1 || 99) - (CATEGORY_ORDER.indexOf(b) + 1 || 99)
  );
  for (const [category, items] of orderedGroups) {
    const list = el("div", { class: "pg-nav-group" }, el("h3", { text: category }));
    for (const section of items.sort((a, b) => a.title.localeCompare(b.title))) {
      const mobile = COMPONENT_META[section.id]?.mobile?.status === "supported";
      const link = el(
        "a",
        { href: `#${section.id}`, "data-section": section.id },
        el("span", { text: section.title }),
        mobile && el("span", { class: "pg-mobile-dot", title: "Mobile mode supported" })
      );
      link.addEventListener("click", (event) => {
        event.preventDefault();
        shell.classList.remove("pg-nav-open");
        select(section.id);
      });
      navLinks.set(section.id, link);
      list.append(link);
    }
    navList.append(list);
  }
  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();
    for (const group of navList.children) {
      let visible = 0;
      for (const link of group.querySelectorAll("a")) {
        const section = sections.get(link.dataset.section).section;
        const match =
          !query ||
          section.title.toLowerCase().includes(query) ||
          section.tag.includes(query);
        link.hidden = !match;
        if (match) visible++;
      }
      group.hidden = visible === 0;
    }
  });

  const renderFrameworkTabs = (sectionId) => {
    frameworkTabs.replaceChildren(
      ...FRAMEWORKS.map((item) =>
        el("a", {
          href: frameworkHref(item, sectionId),
          class: `pg-framework${item.id === current.id ? " active" : ""}`,
          "data-framework": item.id,
          "aria-current": item.id === current.id ? "page" : null,
          text: item.label,
        })
      )
    );
  };

  // ------------------------------------------------------------ state

  const stateOf = () => sections.get(active);

  /** Props passed to the section's root component. */
  const passedProps = (entry) => {
    const { section, config, touched } = entry;
    const props = {};
    const api = propNames(section.tag);
    const model = modelKey(section);
    for (const option of section.options) {
      if (!api.has(option.key)) continue;
      const value = config[option.key];
      const set = touched.has(option.key);
      if (!set && !option.curated) continue;
      if (!set && (value === null || value === undefined)) continue;
      if (option.inherit && value === "") continue;
      // a choice for "not set" that is no value of the prop itself (floatLabel: "off" is false)
      props[option.key] = "unsetValue" in option && value === option.unset ? option.unsetValue : value;
    }
    if (model) props[model] = config[model];
    return props;
  };

  /** Reads the props the component changes itself back from the element. */
  const mirror = (entry) => {
    if (!rootElement || !customElements.get(entry.section.tag)) return;
    const passed = passedProps(entry);
    for (const key of mutableNames(entry.section.tag)) {
      if (!(key in passed) || pending.has(key)) continue;
      entry.config[key] = rootElement[key];
    }
  };

  const decorate = (nodes, entry) =>
    nodes.map((node) => {
      if (!node || typeof node === "string") return node;
      const on = { ...node.on };
      if (node.tag.startsWith("any-")) {
        const isRoot = node.tag === entry.section.tag;
        const events = new Set([
          ...apiOf(node.tag).events,
          ...(isRoot ? entry.section.events : []),
          ...Object.keys(on),
        ]);
        for (const name of events) {
          const own = on[name];
          on[name] = (event) => {
            logEvent(entry, isRoot ? "" : node.tag, name, event?.detail);
            own?.(event);
            scheduleRender();
          };
        }
      } else {
        for (const [name, own] of Object.entries(on)) {
          on[name] = (event) => {
            own(event);
            scheduleRender();
          };
        }
      }
      const model = node.tag === entry.section.tag ? modelKey(entry.section) : null;
      // An undefined prop is not passed at all, the same in every framework.
      const props = Object.fromEntries(
        Object.entries(node.props ?? {}).filter(([, value]) => value !== undefined)
      );
      return {
        ...node,
        props,
        on,
        children: decorate(node.children ?? [], entry),
        // The prop a framework binds two-way (v-model, bind:value). Adapters
        // that use their framework's model syntax call onModel with the value
        // it delivered, which must match what the element holds.
        ...(model
          ? {
              model,
              onModel: (value) => {
                // Like `v-model="state"`: the delivered value becomes the state.
                entry.config[model] = value;
                scheduleRender();
                const element = findRootElement(node.tag);
                if (element && !sameValue(value, element[model])) {
                  logEvent(entry, "binding", `${model} binding mismatch`, {
                    delivered: value,
                    element: element[model],
                  });
                }
              },
            }
          : {}),
      };
    });

  const findRootElement = (tag) => {
    const found = previewHost.querySelector(tag);
    if (found) return found;
    // Modal components may move to a portal; keep the element while connected.
    return rootElement?.isConnected && rootElement.localName === tag ? rootElement : null;
  };

  const elementFor = (tag) =>
    previewHost.querySelector(tag) ??
    (rootElement?.localName === tag ? rootElement : document.querySelector(tag));

  const context = (entry) => ({
    props: passedProps(entry),
    config: entry.config,
    set: (key, value) => {
      entry.config[key] = value;
      entry.touched.add(key);
      pending.add(key);
      refreshControl(key);
      scheduleRender();
    },
    call: (tag, method, ...args) => elementFor(tag)?.[method]?.(...args),
    log: (name, detail) => logEvent(entry, "", name, detail),
  });

  // ------------------------------------------------------------ render

  const scheduleRender = () => {
    if (renderQueued) return;
    renderQueued = true;
    queueMicrotask(() => {
      renderQueued = false;
      render();
    });
  };

  const render = () => {
    const entry = stateOf();
    if (!entry || !handle) return;
    rootElement = findRootElement(entry.section.tag);
    mirror(entry);
    lastTree = decorate(previewFor(entry.section, context(entry)), entry);
    try {
      handle.update(lastTree);
    } catch (error) {
      logEvent(entry, "playground", "render error", String(error?.message ?? error));
      console.error(error);
    }
    pending = new Set();
    renderStateLine(entry);
    for (const [key, update] of controlUpdaters) {
      if (mutableNames(entry.section.tag).has(key) || key === modelKey(entry.section)) update();
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        rootElement = findRootElement(entry.section.tag) ?? rootElement;
        renderInspectorState(entry);
      })
    );
  };

  const renderStateLine = (entry) => {
    const model = modelKey(entry.section);
    if (!model) {
      stateLine.hidden = true;
      return;
    }
    stateLine.hidden = false;
    const value = entry.config[model];
    const text =
      model === "checked"
        ? String(value)
        : Array.isArray(value)
          ? labelsOf(value) || "—"
          : labelOf(value) ?? "—";
    stateLine.replaceChildren("bound value: ", el("strong", { text: String(text) }));
  };

  // ------------------------------------------------------------ events

  const logEvent = (entry, source, name, detail) => {
    entry.log.unshift({
      time: new Date().toLocaleTimeString(),
      source,
      name,
      detail: formatValue(detail),
    });
    entry.log.length = Math.min(entry.log.length, LOG_LIMIT);
    if (entry.section.id === active) renderEvents(entry);
  };

  const renderEvents = (entry) => {
    const counts = new Map();
    for (const item of entry.log) {
      const label = item.source ? `${item.source} › ${item.name}` : item.name;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    tabs.events.replaceChildren("Events", el("span", { class: "pg-count", text: String(entry.log.length) }));

    const filter = el("input", {
      type: "search",
      class: "pg-filter",
      placeholder: "Filter events",
      value: logFilter,
    });
    filter.addEventListener("input", () => {
      logFilter = filter.value;
      renderEvents(entry);
      const next = panes.events.querySelector(".pg-filter");
      next?.focus();
      next?.setSelectionRange(logFilter.length, logFilter.length);
    });
    const clear = el("button", {
      type: "button",
      class: "pg-text-button",
      text: "clear",
      onclick: () => {
        entry.log = [];
        renderEvents(entry);
      },
    });
    const head = el("div", { class: "debug-head" }, filter, clear);
    const chips = el(
      "div",
      { class: "pg-event-counts" },
      [...counts].map(([label, count]) =>
        el("button", {
          type: "button",
          class: "pg-event-chip",
          text: `${label} ×${count}`,
          onclick: () => {
            logFilter = label.split(" › ").pop();
            renderEvents(entry);
          },
        })
      )
    );
    const query = logFilter.trim().toLowerCase();
    const rows = entry.log.filter(
      (item) =>
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.source.toLowerCase().includes(query) ||
        item.detail.toLowerCase().includes(query)
    );
    const list = el(
      "div",
      { class: "event-log" },
      rows.length
        ? rows.map((item) =>
            el(
              "div",
              { class: "event-row" },
              el("span", { class: "event-time", text: item.time }),
              el(
                "span",
                { class: "event-name" },
                item.source && el("small", { text: `${item.source} › ` }),
                item.name
              ),
              el("code", { class: "event-detail", text: item.detail })
            )
          )
        : el("div", {
            class: "event-empty",
            text: entry.log.length ? "no events match the filter" : "interact with the component…",
          })
    );
    panes.events.replaceChildren(head, chips, list);
  };

  // ------------------------------------------------------------ state tab

  const renderInspectorState = (entry) => {
    if (entry.section.id !== active) return;
    const node = findNode(lastTree, entry.section.tag);
    const passed = node?.props ?? {};
    const mutable = mutableNames(entry.section.tag);
    const element = rootElement;
    let mismatches = 0;
    const rows = Object.entries(passed)
      .filter(([key, value]) => typeof value !== "function" && key !== "class" && key !== "slot")
      .map(([key, value]) => {
        const actual = element ? element[key] : undefined;
        const equal = element ? sameValue(value, actual) : true;
        if (!equal) mismatches++;
        return el(
          "tr",
          { class: equal ? "" : "mismatch" },
          el(
            "th",
            { scope: "row" },
            key,
            mutable.has(key) && el("span", { class: "pg-tag", text: "state" })
          ),
          el("td", {}, el("code", { text: formatValue(value, 160) })),
          el("td", {}, el("code", { text: element ? formatValue(actual, 160) : "—" })),
          el("td", { class: "pg-status", text: equal ? "✓" : "≠" })
        );
      });
    tabs.state.replaceChildren(
      "State",
      el("span", {
        class: `pg-count${mismatches ? " pg-count-alert" : ""}`,
        text: mismatches ? `${mismatches} ≠` : "✓",
      })
    );
    panes.state.replaceChildren(
      el("p", {
        class: "pg-hint",
        text: element
          ? `What ${current.label} passed to <${entry.section.tag}> and what the element holds now. A ≠ row is a binding or component anomaly; "state" props follow the component.`
          : `<${entry.section.tag}> is not rendered.`,
      }),
      el(
        "table",
        { class: "pg-state-table" },
        el(
          "thead",
          {},
          el("tr", {}, el("th", { text: "prop" }), el("th", { text: "passed" }), el("th", { text: "element" }), el("th", {}))
        ),
        el("tbody", {}, rows)
      )
    );
  };

  // ------------------------------------------------------------ props tab

  const refreshControl = (key) => controlUpdaters.get(key)?.();

  const optionGroup = (entry, option) => {
    const api = propNames(entry.section.tag);
    if (!api.has(option.key)) return "Demo";
    if (mutableNames(entry.section.tag).has(option.key)) return "State";
    if (STYLE_KEYS.has(option.key)) return "Style & Pass Through";
    if (MOBILE_KEYS.has(option.key)) return "Mobile";
    return option.curated ? "Component" : "More props";
  };

  const createControl = (entry, option) => {
    const { config, touched } = entry;
    const commit = (value) => {
      config[option.key] = value;
      touched.add(option.key);
      pending.add(option.key);
      label.classList.add("pg-touched");
      scheduleRender();
    };
    let input;
    let update;
    if (option.type === "toggle") {
      input = el("input", { type: "checkbox" });
      input.addEventListener("change", () => commit(input.checked));
      update = () => (input.checked = !!config[option.key]);
    } else if (option.type === "select") {
      input = el(
        "select",
        {},
        option.choices.map((choice) =>
          el("option", { value: choice, text: choice === "" ? (option.inherit ? "(inherit)" : "(default)") : choice })
        )
      );
      input.addEventListener("change", () => commit(input.value));
      update = () => (input.value = config[option.key] ?? "");
    } else if (option.type === "json") {
      input = el("textarea", { class: "control-json", rows: 3, spellcheck: "false" });
      input.addEventListener("input", () => {
        const raw = input.value.trim();
        try {
          if (raw) JSON.parse(raw);
          input.classList.remove("pg-invalid");
          commit(parseOptionValue(option, raw));
        } catch {
          input.classList.add("pg-invalid");
        }
      });
      update = () => {
        if (document.activeElement !== input) input.value = formatOptionValue(option, config[option.key]);
      };
    } else {
      input = el("input", { type: option.type === "number" ? "number" : "text" });
      if (option.type === "number") {
        if (option.min != null) input.min = String(option.min);
        if (option.max != null) input.max = String(option.max);
        input.step = String(option.step ?? 1);
      }
      input.addEventListener("input", () =>
        commit(option.type === "number" ? parseOptionValue(option, input.value) : input.value)
      );
      update = () => {
        if (document.activeElement !== input) input.value = formatOptionValue(option, config[option.key]);
      };
    }
    update();
    controlUpdaters.set(option.key, update);
    const label = el(
      "label",
      { class: `control control-${option.type}${touched.has(option.key) ? " pg-touched" : ""}` },
      el("span", { class: "pg-control-name" }, option.key, option.type === "json" && el("small", { text: "JSON" })),
      input
    );
    return label;
  };

  const renderProps = (entry) => {
    controlUpdaters = new Map();
    const grouped = new Map();
    for (const option of entry.section.options) {
      const group = optionGroup(entry, option);
      if (!grouped.has(group)) grouped.set(group, []);
      grouped.get(group).push(option);
    }
    const order = ["Component", "Demo", "State", "Mobile", "Style & Pass Through", "More props"];
    const blocks = order
      .filter((group) => grouped.has(group))
      .map((group) => {
        const controls = grouped.get(group).map((option) => createControl(entry, option));
        const body = el("div", { class: "pg-controls" }, controls);
        if (group === "More props") {
          return el(
            "details",
            { class: "pg-group" },
            el("summary", { text: `${group} · ${controls.length}` }),
            body
          );
        }
        return el("section", { class: "pg-group" }, el("h4", { text: group }), body);
      });
    const reset = el("button", {
      type: "button",
      class: "pg-text-button",
      text: "reset",
      onclick: () => {
        const fresh = SECTIONS.find((item) => item.id === entry.section.id);
        for (const option of fresh.options) entry.config[option.key] = option.value;
        const model = modelKey(fresh);
        if (model) entry.config[model] = fresh.initial;
        entry.touched.clear();
        mountSection(entry.section.id);
      },
    });
    panes.props.replaceChildren(
      el("div", { class: "debug-head" }, el("span", { class: "pg-hint", text: "Changed props are marked; state props follow the component." }), reset),
      ...blocks
    );
  };

  // ------------------------------------------------------------ sections

  const renderHead = (entry) => {
    const { section } = entry;
    const meta = COMPONENT_META[section.id];
    const index = SECTIONS.indexOf(section) + 1;
    const mobile = meta?.mobile;
    stageTitle.replaceChildren(
      el(
        "div",
        { class: "component-title" },
        el("span", { class: "component-index", text: String(index).padStart(2, "0") }),
        el("h1", { text: section.title }),
        el("code", { class: "component-tag", text: `<${section.tag}>` })
      ),
      el(
        "p",
        { class: "preview-description" },
        section.description,
        mobile &&
          el("span", {
            class: `pg-pill pg-pill-${mobile.status}`,
            text: mobile.status === "supported" ? "mobile ready" : `mobile in ${mobile.milestone}`,
          }),
        el("span", { class: "pg-pill", text: `${current.label} · ${current.binding}` })
      )
    );
  };

  const mountSection = (id) => {
    const entry = sections.get(id);
    handle?.unmount();
    previewHost.replaceChildren();
    rootElement = null;
    lastTree = [];
    pending = new Set();
    workspace.id = id;
    handle = adapter.mount(previewHost, {
      report: (message, detail) => logEvent(entry, "binding", message, detail),
    });
    renderHead(entry);
    renderProps(entry);
    renderEvents(entry);
    render();
  };

  const select = (id) => {
    if (!sections.has(id)) id = SECTIONS[0].id;
    active = id;
    if (location.hash.slice(1) !== id) history.replaceState(null, "", `#${id}`);
    for (const [key, link] of navLinks) {
      link.classList.toggle("active", key === id);
      link.setAttribute("aria-current", key === id ? "page" : "false");
    }
    navLinks.get(id)?.scrollIntoView({ block: "nearest" });
    renderFrameworkTabs(id);
    document.title = `${sections.get(id).section.title} · AnywhereUI × ${current.label}`;
    mountSection(id);
  };

  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (id !== active && sections.has(id)) select(id);
  });

  selectTab(["props", "events", "state"].includes(store.tab) ? store.tab : "props");
  select(location.hash.slice(1));

  return { select, render: scheduleRender };
}
