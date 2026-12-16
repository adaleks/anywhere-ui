import { useEffect, useState } from "react";
import {
  AnyAutocomplete,
  AnyBadge,
  AnyButton,
  AnyCheckbox,
  AnyDropdown,
  AnyInputNumber,
  AnyInputSwitch,
  AnySelectButton,
  AnyToggleButton,
  AnySlider,
  AnyTag,
  AnyChip,
  AnyInputText,
  AnyInputTextarea,
  AnyListbox,
  AnyMultiselect,
  AnyRadioButton,
  AnyRadioGroup,
  AnyRippleEffect,
  AnyTabPanel,
  AnyTabView,
  AnyVirtualScroller,
} from "@anywhere-ui/react";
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
import "./shared/playground.css";

type LogEntry = { time: string; name: string; detail: string };

export default function App() {
  const [theme, setTheme] = useState("anywhere-default-dark-violet");
  const [config, setConfig] = useState<any>(defaultConfig);
  const [values, setValues] = useState<any>(defaultValues);
  const [logs, setLogs] = useState<Record<string, LogEntry[]>>({});

  useEffect(() => {
    document.documentElement.setAttribute("data-framework", "react");
    document.documentElement.setAttribute("data-theme", theme);
    if (!theme) document.documentElement.removeAttribute("data-theme");
  }, [theme]);

  const setOption = (sectionId: string, key: string, value: any) => {
    setConfig((previous: any) => ({
      ...previous,
      [sectionId]: { ...previous[sectionId], [key]: value },
    }));
  };

  const append = (sectionId: string, name: string, detail: any) => {
    const entry: LogEntry = {
      time: new Date().toLocaleTimeString(),
      name,
      detail: JSON.stringify(detail ?? null),
    };
    setLogs((previous) => ({
      ...previous,
      [sectionId]: [entry, ...(previous[sectionId] ?? [])].slice(0, 40),
    }));
  };

  const modelProps = (section: any) => {
    if (section.model === "value") return { value: values[section.id] };
    if (section.model === "checked") return { checked: values[section.id] };
    return {};
  };

  const events = (section: any) => ({
    onValueChange: (event: CustomEvent) => {
      const detail = event.detail;
      const next =
        section.model === "checked"
          ? detail?.checked
          : detail?.value !== undefined
            ? detail.value
            : detail;
      setValues((previous: any) => ({ ...previous, [section.id]: next }));
      append(section.id, "valueChange", detail);
    },
    onAOnClick: (event: CustomEvent) => append(section.id, "aOnClick", event.detail ?? {}),
    ...(section.id === "autocomplete"
      ? {
          onAOnQuery: (event: CustomEvent) =>
            append(section.id, "aOnQuery", event.detail ?? {}),
        }
      : {}),
    ...(section.id === "chip"
      ? {
          onAOnRemove: (event: CustomEvent) => {
            // Keep the chip in the playground; only log the event.
            event.preventDefault();
            append(section.id, "aOnRemove", { label: event.detail?.label });
          },
        }
      : {}),
    ...(section.id === "slider"
      ? {
          onSlideEnd: (event: CustomEvent) =>
            append(section.id, "slideEnd", event.detail ?? {}),
        }
      : {}),
  });

  const preview = (section: any) => {
    const props: any = { ...config[section.id], ...modelProps(section) };
    const handlers = events(section);

    switch (section.id) {
      case "button":
        return <AnyButton {...props} {...handlers} />;
      case "autocomplete":
        return <AnyAutocomplete {...props} {...handlers} />;
      case "input-text":
        return <AnyInputText {...props} {...handlers} />;
      case "input-textarea":
        return <AnyInputTextarea {...props} {...handlers} />;
      case "input-number":
        return <AnyInputNumber {...props} {...handlers} />;
      case "input-switch":
        return <AnyInputSwitch {...props} {...handlers} />;
      case "select-button":
        return <AnySelectButton {...props} {...handlers} />;
      case "tag":
        return <AnyTag {...props} />;
      case "chip":
        return <AnyChip {...props} {...handlers} />;
      case "slider":
        return <AnySlider {...props} {...handlers} />;
      case "toggle-button":
        return <AnyToggleButton {...props} {...handlers} />;
      case "checkbox":
        return <AnyCheckbox {...props} {...handlers} />;
      case "radio-button":
        return (
          <AnyRadioGroup {...props} {...handlers}>
            <AnyRadioButton
              name={config["radio-button"].name}
              value="angular"
              label="Angular"
              disabled={config["radio-button"].disabled}
            />
            <AnyRadioButton
              name={config["radio-button"].name}
              value="vue"
              label="Vue"
              disabled={config["radio-button"].disabled}
            />
            <AnyRadioButton
              name={config["radio-button"].name}
              value="svelte"
              label="Svelte"
              disabled={config["radio-button"].disabled}
            />
          </AnyRadioGroup>
        );
      case "dropdown":
        return <AnyDropdown {...props} options={config[section.id].options} {...handlers} />;
      case "listbox":
        return <AnyListbox {...props} options={config[section.id].options} {...handlers} />;
      case "multiselect":
        return <AnyMultiselect {...props} options={config[section.id].options} {...handlers} />;
      case "tab-view":
        return (
          <div
            onClick={() => {
              window.setTimeout(() => {
                const view = document.querySelector("any-tab-view") as any;
                append(section.id, "activeIndex", view?.activeIndex ?? 0);
              }, 60);
            }}
          >
            <AnyTabView activeIndex={config["tab-view"].activeIndex}>
              <AnyTabPanel header="Overview">
                <p className="preview-description">The first panel with any content.</p>
              </AnyTabPanel>
              <AnyTabPanel header="Details" disabled={config["tab-view"].disableSecond}>
                <p className="preview-description">The second panel.</p>
              </AnyTabPanel>
              <AnyTabPanel header="Notes">
                <p className="preview-description">The third panel.</p>
              </AnyTabPanel>
            </AnyTabView>
          </div>
        );
      case "dialog":
      case "drawer":
      case "tooltip":
      case "popover":
      case "menu":
      case "menubar":
      case "breadcrumb":
      case "contextmenu":
      case "skeleton":
      case "progress-bar":
      case "confirm-dialog":
      case "accordion":
      case "tree":
      case "date-picker":
      case "data-table":
      case "paginator":
      case "toast":
        return (
          <div
            className="shell-example-host"
            ref={(element) => {
              if (element) mountShellExample(element, section.id, config[section.id]);
            }}
          />
        );      case "app-shell":
        return (
          <div
            className="shell-example-host"
            ref={(element) => {
              if (element) setupShellDemo(element, config[section.id].items);
            }}
            dangerouslySetInnerHTML={{ __html: SHELL_MARKUP }}
          />
        );      case "virtual-scroller": {
        const customItems = config["virtual-scroller"].items;
        const items =
          Array.isArray(customItems) && customItems.length
            ? customItems
            : Array.from(
                { length: Number(config["virtual-scroller"].itemCount) },
                (_, index) => ({ label: `Item ${index + 1}`, value: index + 1 })
              );
        return (
          <AnyVirtualScroller
            {...handlers}
            items={items}
            itemSize={Number(config["virtual-scroller"].itemSize)}
            scrollerHeight={config["virtual-scroller"].scrollerHeight}
          >
            <div slot="item">#=item.label#</div>
          </AnyVirtualScroller>
        );
      }
      case "badge":
        return <AnyBadge {...config.badge} />;
      case "ripple-effect":
        return (
          <div
            className="ripple-host"
            onClick={() => append(section.id, "aOnClick", { type: config["ripple-effect"].type })}
          >
            Click me
            <AnyRippleEffect type={config["ripple-effect"].type} />
          </div>
        );
      default:
        return null;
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

  const initialSectionId = () => {
    const hash = window.location.hash.replace(/^#/, "");
    return SECTIONS.some((section) => section.id === hash)
      ? hash
      : SECTIONS[0].id;
  };
  const [activeId, setActiveId] = useState(initialSectionId);
  const activeSection =
    SECTIONS.find((section) => section.id === activeId) ?? SECTIONS[0];
  const visibleSections = SECTIONS.filter((section) => section.id === activeId);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (SECTIONS.some((section) => section.id === hash)) {
        setActiveId(hash);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const selectSection = (id: string) => {
    setActiveId(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="site">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark">ANY</span>
          <span className="brand-name">
            ANYWHERE<span>UI</span>
          </span>
          <span className="framework-badge">React</span>
        </div>
        <div className="header-actions">
          <a className="back-link" href="../">← Examples</a>
          <label className="theme-select">
            Theme
            <select value={theme} onChange={(event) => setTheme(event.target.value)}>
              <option value="">Violet light</option>
              <option value="anywhere-default-dark-violet">Violet dark (default)</option>
              <option value="anywhere-default-light-purple">Purple light</option>
              <option value="anywhere-default-dark-purple">Purple dark</option>
              <option value="bootstrap4-light-blue">Bootstrap light blue</option>
              <option value="bootstrap4-light-purple">Bootstrap light purple</option>
              <option value="bootstrap4-dark-blue">Bootstrap dark blue</option>
              <option value="bootstrap4-dark-purple">Bootstrap dark purple</option>
            </select>
          </label>
        </div>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow">AnywhereUI × React</div>
          <h1>
            Every component.
            <br />
            <em>React native</em> feel.
          </h1>
          <p>
            One playground for all 32 AnywhereUI components with the React bindings: every option is
            live, every event is logged, and the same design language continues across the other
            frameworks.
          </p>
          <div className="hero-meta">
            <span className="chip">
              <strong>32</strong> components
            </span>
            <span className="chip">
              React <strong>19</strong>
            </span>
            <span className="chip">@anywhere-ui/react</span>
            <span className="chip">v{APP_VERSION}</span>
          </div>
        </div>
        <aside className="hero-card">
          <h2>Active component</h2>
          <div className="section-list">
            <strong>{activeSection.title}</strong>
            <p>{activeSection.description}</p>
            <code>{`<${activeSection.tag}>`}</code>
          </div>
        </aside>
      </section>

      <nav className="component-nav">
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className={activeId === section.id ? "active" : ""}
            onClick={(event) => {
              event.preventDefault();
              selectSection(section.id);
            }}
          >
            {section.title}
          </a>
        ))}
      </nav>

      <main className="sections">
        {visibleSections.map((section) => {
          const index = SECTIONS.indexOf(section);
          const sectionLogs = logs[section.id] ?? [];
          return (
            <section className="component" id={section.id} key={section.id}>
              <header className="component-head">
                <div className="component-title">
                  <span className="component-index">{String(index + 1).padStart(2, "0")}</span>
                  <h2>{section.title}</h2>
                </div>
                <code className="component-tag">&lt;{section.tag}&gt;</code>
              </header>
              <div className="component-body">
                <div className="preview">
                  <div className="preview-inner">{preview(section)}</div>
                  <p className="preview-description">{section.description}</p>
                  {section.model !== "none" && (
                    <div className="state-line">
                      bound value: <strong>{displayValue(section)}</strong>
                    </div>
                  )}
                </div>
                <aside className="panel">
                  <div>
                    <h3 className="panel-title">Options</h3>
                    <div className="controls">
                      {section.options.map((option: any) => (
                        <label className="control" key={option.key}>
                          <span>{option.key}{option.type === "json" ? " (JSON)" : ""}</span>
                          {option.type === "toggle" ? (
                            <input
                              type="checkbox"
                              checked={!!config[section.id][option.key]}
                              onChange={(event) =>
                                setOption(section.id, option.key, event.target.checked)
                              }
                            />
                          ) : option.type === "select" ? (
                            <select
                              value={config[section.id][option.key]}
                              onChange={(event) =>
                                setOption(section.id, option.key, event.target.value)
                              }
                            >
                              {option.choices.map((choice: string) => (
                                <option value={choice} key={choice}>
                                  {choice || "(default)"}
                                </option>
                              ))}
                            </select>
                          ) : option.type === "number" ? (
                            <input
                              type="number"
                              value={config[section.id][option.key]}
                              min={option.min}
                              max={option.max}
                              step={option.step}
                              onChange={(event) =>
                                setOption(section.id, option.key, Number(event.target.value))
                              }
                            />
                          ) : option.type === "json" ? (
                            <textarea
                              className="control-json"
                              rows={3}
                              value={formatOptionValue(option, config[section.id][option.key])}
                              onChange={(event) =>
                                setOption(
                                  section.id,
                                  option.key,
                                  parseOptionValue(option, event.target.value)
                                )
                              }
                            />
                          ) : (
                            <input
                              type="text"
                              value={config[section.id][option.key]}
                              onChange={(event) =>
                                setOption(section.id, option.key, event.target.value)
                              }
                            />
                          )}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="debug">
                    <div className="debug-head">
                      <h3 className="panel-title">Events</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setLogs((previous) => ({ ...previous, [section.id]: [] }))
                        }
                      >
                        clear
                      </button>
                    </div>
                    <div className="event-log">
                      {sectionLogs.length === 0 ? (
                        <div className="event-empty">interact with the component…</div>
                      ) : (
                        sectionLogs.map((entry, logIndex) => (
                          <div className="event-row" key={`${entry.time}-${logIndex}`}>
                            <span className="event-time">{entry.time}</span>
                            <span className="event-name">{entry.name}</span>
                            <span className="event-detail">{entry.detail}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </aside>
              </div>
            </section>
          );
        })}
      </main>

      <footer className="chapter-footer">
        <span>AnywhereUI × React · all components, options and events in one page.</span>
        <a href="https://github.com/adaleks/anywhere-ui" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </footer>
    </div>
  );
}
