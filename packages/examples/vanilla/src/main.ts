import { defineCustomElements } from "@anywhere-ui/core/dist/components/index.js";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./shared/playground.css";
import {
  CITY_OPTIONS,
  FRAMEWORK_OPTIONS,
  LANGUAGE_OPTIONS,
  SECTIONS,
  SHELL_MARKUP,
  defaultConfig,
  defaultValues,
  formatOptionValue,
  labelOf,
  labelsOf,
  parseOptionValue,
} from "./shared/sections.js";
import { setupShellDemo } from "./shared/shell-demo.js";
import { mountShellExample } from "./shared/shell-examples.js";
import { APP_VERSION } from "./shared/version.js";

type LogEntry = { time: string; name: string; detail: string };

const config: any = defaultConfig();
const values: any = defaultValues();
const logs: Record<string, LogEntry[]> = {};
const logElements: Record<string, HTMLElement> = {};

const app = document.querySelector("#app")!;

const h = (tag: string, className = "", text = "") => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
};

const append = (sectionId: string, name: string, detail: any) => {
  const entry: LogEntry = {
    time: new Date().toLocaleTimeString(),
    name,
    detail: JSON.stringify(detail ?? null),
  };
  logs[sectionId] = [entry, ...(logs[sectionId] ?? [])].slice(0, 40);
  renderLog(sectionId);
};

const renderLog = (sectionId: string) => {
  const element = logElements[sectionId];
  if (!element) return;
  element.replaceChildren();
  const entries = logs[sectionId] ?? [];
  if (!entries.length) {
    element.append(h("div", "event-empty", "interact with the component…"));
    return;
  }
  for (const entry of entries) {
    const row = h("div", "event-row");
    row.append(
      h("span", "event-time", entry.time),
      h("span", "event-name", entry.name),
      h("span", "event-detail", entry.detail)
    );
    element.append(row);
  }
};

const displayValue = (section: any) => {
  if (section.model === "checked") return String(values[section.id]);
  if (section.model === "value") {
    const value = values[section.id];
    if (Array.isArray(value)) return labelsOf(value) || "—";
    return labelOf(value) ?? "—";
  }
  return "";
};

const virtualItems = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    label: `Item ${index + 1}`,
    value: index + 1,
  }));

const optionValues = (section: any) => {
  const props: any = { ...config[section.id] };
  if (section.model === "value") props.value = values[section.id];
  if (section.model === "checked") props.checked = values[section.id];
  if (section.id === "virtual-scroller") {
    const customItems = config["virtual-scroller"].items;
    props.items =
      Array.isArray(customItems) && customItems.length
        ? customItems
        : virtualItems(Number(config["virtual-scroller"].itemCount));
  }
  return props;
};

const applyProps = (section: any, component: any, stateLine?: HTMLElement) => {
  const target =
    component?.classList?.contains("shell-example-host")
      ? Array.from(component.children).find((child) =>
          child.tagName.startsWith("ANY-")
        ) ?? component
      : component;
  const props = optionValues(section);
  for (const [key, value] of Object.entries(props)) {
    try {
      target[key] = value;
    } catch {
      // ignore read-only properties
    }
  }

  if (section.id === "tab-view") {
    const panels = Array.from(component.querySelectorAll("any-tab-panel"));
    if (panels[1]) panels[1].disabled = !!config["tab-view"].disableSecond;
  }

  if (stateLine) {
    stateLine.replaceChildren(
      document.createTextNode("bound value: "),
      Object.assign(document.createElement("strong"), {
        textContent: displayValue(section),
      })
    );
  }
};

const createPreview = (section: any, stateLine: HTMLElement) => {
  if (["dialog", "drawer", "tooltip", "popover", "menu", "menubar", "breadcrumb", "contextmenu", "toast", "paginator", "data-table", "date-picker", "tree", "accordion", "confirm-dialog", "skeleton", "progress-bar"].includes(section.id)) {
    const host = document.createElement("div");
    host.className = "shell-example-host";
    mountShellExample(host, section.id, config[section.id]);
    return host;
  }
  if (section.id === "app-shell") {
    const host = document.createElement("div");
    host.className = "shell-example-host";
    host.innerHTML = SHELL_MARKUP;
    setupShellDemo(host, config["app-shell"].items);
    return host;
  }
  if (section.id === "ripple-effect") {
    const host = h("div", "ripple-host", "Click me");
    const ripple = document.createElement("any-ripple-effect");
    ripple.type = config["ripple-effect"].type;
    host.append(ripple);
    host.addEventListener("click", () =>
      append(section.id, "aOnClick", { type: config["ripple-effect"].type })
    );
    return host;
  }

  const component: any = document.createElement(section.tag);
  applyProps(section, component, stateLine);

  if (section.model) {
    component.addEventListener("valueChange", (event: CustomEvent) => {
      const detail = event.detail;
      values[section.id] =
        section.model === "checked"
          ? detail?.checked
          : detail?.value !== undefined
            ? detail.value
            : detail;
      append(section.id, "valueChange", detail);
      applyProps(section, component, stateLine);
    });
  }

  component.addEventListener("aOnClick", (event: CustomEvent) => {
    append(section.id, "aOnClick", event.detail ?? {});
  });

  if (section.id === "radio-button") {
    component.name = config["radio-button"].name;
    for (const [value, label] of [
      ["angular", "Angular"],
      ["vue", "Vue"],
      ["svelte", "Svelte"],
    ]) {
      const radio = document.createElement("any-radio-button");
      radio.name = config["radio-button"].name;
      radio.value = value;
      radio.label = label;
      radio.disabled = !!config["radio-button"].disabled;
      component.append(radio);
    }
  }

  if (section.id === "tab-view") {
    for (const [header, text] of [
      ["Overview", "The first panel with any content."],
      ["Details", "The second panel."],
      ["Notes", "The third panel."],
    ]) {
      const panel = document.createElement("any-tab-panel");
      panel.header = header;
      const paragraph = h("p", "preview-description", text);
      panel.append(paragraph);
      component.append(panel);
    }
    component.addEventListener("click", () => {
      window.setTimeout(() => {
        append(section.id, "activeIndex", component.activeIndex ?? 0);
      }, 60);
    });
  }

  if (section.id === "virtual-scroller") {
    component.innerHTML = '<div slot="item">#=item.label#</div>';
    applyProps(section, component, stateLine);
  }

  return component;
};

const createSection = (section: any, index: number) => {
  const article = h("section", "component");
  article.id = section.id;

  const header = h("header", "component-head");
  const title = h("div", "component-title");
  title.append(
    h("span", "component-index", String(index + 1).padStart(2, "0")),
    h("h2", "", section.title)
  );
  header.append(title, h("code", "component-tag", `<${section.tag}>`));

  const body = h("div", "component-body");
  const preview = h("div", "preview");
  const inner = h("div", "preview-inner");
  const stateLine = h("div", "state-line");
  const component = createPreview(section, stateLine);
  inner.append(component);
  preview.append(inner, h("p", "preview-description", section.description));
  if (section.model !== "none") preview.append(stateLine);

  const panel = h("aside", "panel");
  const controlsBlock = h("div");
  controlsBlock.append(h("h3", "panel-title", "Options"));
  const controls = h("div", "controls");

  for (const option of section.options) {
    const label = h("label", "control");
    label.append(
      h("span", "", option.key + (option.type === "json" ? " (JSON)" : ""))
    );
    let input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (option.type === "toggle") {
      input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !!config[section.id][option.key];
      input.addEventListener("change", () => {
        config[section.id][option.key] = input.checked;
        applyProps(section, component, stateLine);
      });
    } else if (option.type === "select") {
      const select = document.createElement("select");
      for (const choice of option.choices) {
        const optionElement = document.createElement("option");
        optionElement.value = choice;
        optionElement.textContent = choice || "(default)";
        select.append(optionElement);
      }
      select.value = config[section.id][option.key];
      select.addEventListener("change", () => {
        config[section.id][option.key] = select.value;
        applyProps(section, component, stateLine);
      });
      input = select;
    } else if (option.type === "json") {
      const textarea = document.createElement("textarea");
      textarea.className = "control-json";
      textarea.rows = 3;
      textarea.value = formatOptionValue(option, config[section.id][option.key]);
      textarea.addEventListener("input", () => {
        config[section.id][option.key] = parseOptionValue(
          option,
          textarea.value
        );
        applyProps(section, component, stateLine);
      });
      input = textarea;
    } else {
      input = document.createElement("input");
      input.type = option.type === "number" ? "number" : "text";
      if (option.type === "number") {
        input.min = String(option.min ?? "");
        input.max = String(option.max ?? "");
        input.step = String(option.step ?? 1);
      }
      input.value = String(config[section.id][option.key] ?? "");
      input.addEventListener("input", () => {
        config[section.id][option.key] =
          option.type === "number" ? Number(input.value) : input.value;
        applyProps(section, component, stateLine);
      });
    }
    label.append(input);
    controls.append(label);
  }
  controlsBlock.append(controls);

  const debug = h("div", "debug");
  const debugHead = h("div", "debug-head");
  debugHead.append(h("h3", "panel-title", "Events"));
  const clear = h("button", "", "clear");
  clear.type = "button";
  clear.addEventListener("click", () => {
    logs[section.id] = [];
    renderLog(section.id);
  });
  debugHead.append(clear);
  const log = h("div", "event-log");
  logElements[section.id] = log;
  debug.append(debugHead, log);
  renderLog(section.id);

  panel.append(controlsBlock, debug);
  body.append(preview, panel);
  article.append(header, body);
  return article;
};

const buildSite = () => {
  const site = h("div", "site");

  const header = h("header", "site-header");
  const brand = h("div", "brand");
  brand.append(
    h("span", "brand-mark", "ANY"),
    Object.assign(h("span", "brand-name"), {
      innerHTML: "ANYWHERE<span>UI</span>",
    }),
    h("span", "framework-badge", "Vanilla")
  );
  const actions = h("div", "header-actions");
  const back = h("a", "back-link", "← Examples");
  back.href = "../";
  actions.append(back);
  const themeLabel = h("label", "theme-select", "Theme ");
  const themeSelect = document.createElement("select");
  for (const [value, label] of [
    ["", "Violet light"],
    ["anywhere-default-dark-violet", "Violet dark (default)"],
    ["anywhere-default-light-purple", "Purple light"],
    ["anywhere-default-dark-purple", "Purple dark"],
    ["bootstrap4-light-blue", "Bootstrap light blue"],
    ["bootstrap4-light-purple", "Bootstrap light purple"],
    ["bootstrap4-dark-blue", "Bootstrap dark blue"],
    ["bootstrap4-dark-purple", "Bootstrap dark purple"],
  ]) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    themeSelect.append(option);
  }
  themeSelect.value = "anywhere-default-dark-violet";
  themeSelect.addEventListener("change", () => {
    if (themeSelect.value) {
      document.documentElement.setAttribute("data-theme", themeSelect.value);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  });
  themeLabel.append(themeSelect);
  actions.append(themeLabel);
  header.append(brand, actions);

  const hero = h("section", "hero");
  const heroCopy = h("div");
  heroCopy.append(h("div", "eyebrow", "AnywhereUI × Vanilla"));
  heroCopy.append(
    Object.assign(h("h1"), {
      innerHTML: "Every component.<br /><em>Vanilla native</em> feel.",
    })
  );
  heroCopy.append(
    h(
      "p",
      "",
      "One playground for all 23 AnywhereUI components with plain custom elements: every option is live, every event is logged, and the same design language continues across the other frameworks."
    )
  );
  const meta = h("div", "hero-meta");
  for (const [strong, text] of [
    ["23", " components"],
    ["", "Web Components"],
    ["", "@anywhere-ui/core"],
    ["", `v${APP_VERSION}`],
  ] as const) {
    const chip = h("span", "chip");
    if (strong) chip.append(h("strong", "", strong));
    chip.append(document.createTextNode(text));
    meta.append(chip);
  }
  heroCopy.append(meta);

  const initialSectionId = () => {
    const hash = window.location.hash.replace(/^#/, "");
    return SECTIONS.some((section) => section.id === hash)
      ? hash
      : SECTIONS[0].id;
  };
  let activeId = initialSectionId();

  const card = h("aside", "hero-card");
  card.append(h("h2", "", "Active component"));
  const cardBody = h("div", "section-list");
  card.append(cardBody);
  hero.append(heroCopy, card);

  const nav = h("nav", "component-nav");
  for (const section of SECTIONS) {
    const link = h("a", "", section.title);
    link.href = `#${section.id}`;
    link.dataset.section = section.id;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      selectSection(section.id);
    });
    nav.append(link);
  }

  const main = h("main", "sections");

  const renderActive = () => {
    const section = SECTIONS.find((item) => item.id === activeId) ?? SECTIONS[0];
    cardBody.replaceChildren(
      h("strong", "", section.title),
      h("p", "", section.description),
      h("code", "", `<${section.tag}>`)
    );
    nav.querySelectorAll("a").forEach((link) => {
      link.classList.toggle(
        "active",
        (link as HTMLElement).dataset.section === activeId
      );
    });
    main.replaceChildren(createSection(section, SECTIONS.indexOf(section)));
  };

  const selectSection = (id: string) => {
    activeId = id;
    history.replaceState(null, "", `#${id}`);
    renderActive();
  };

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace(/^#/, "");
    if (SECTIONS.some((section) => section.id === hash)) {
      activeId = hash;
      renderActive();
    }
  });

  renderActive();

  const footer = h("footer", "chapter-footer");
  footer.append(h("span", "", "AnywhereUI × Vanilla · all components, options and events in one page."));
  const github = h("a", "", "GitHub ↗");
  github.href = "https://github.com/adaleks/anywhere-ui";
  github.target = "_blank";
  footer.append(github);

  site.append(header, hero, nav, main, footer);
  app.append(site);
  document.documentElement.setAttribute("data-framework", "vanilla");
};

defineCustomElements();
buildSite();
