<script lang="ts">
  import { onMount } from "svelte";
  import {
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
    AnyAutocomplete,
    AnyDatePicker,
    AnyAccordion,
    AnyAccordionPanel,
    AnyTree,
    AnyDataTable,
    AnyPaginator,
    AnyProgressBar,
    AnySkeleton,
    AnyConfirmDialog,
  } from "@anywhere-ui/svelte";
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

  const components: Record<string, any> = {
    button: AnyButton,
    "input-text": AnyInputText,
    "input-textarea": AnyInputTextarea,
    "input-number": AnyInputNumber,
    "input-switch": AnyInputSwitch,
    "select-button": AnySelectButton,
    "toggle-button": AnyToggleButton,
    slider: AnySlider,
    tag: AnyTag,
    chip: AnyChip,
    checkbox: AnyCheckbox,
    "radio-button": AnyRadioGroup,
    dropdown: AnyDropdown,
    listbox: AnyListbox,
    multiselect: AnyMultiselect,
    "tab-view": AnyTabView,
    "virtual-scroller": AnyVirtualScroller,
    badge: AnyBadge,
    autocomplete: AnyAutocomplete,
    "date-picker": AnyDatePicker,
    accordion: AnyAccordion,
    tree: AnyTree,
    "data-table": AnyDataTable,
    paginator: AnyPaginator,
    skeleton: AnySkeleton,
    "progress-bar": AnyProgressBar,
    "confirm-dialog": AnyConfirmDialog,
  };

  type LogEntry = { time: string; name: string; detail: string };

  let theme = $state("anywhere-default-dark-violet");
  let config = $state<any>(defaultConfig());
  let values = $state<any>(defaultValues());
  let logs = $state<Record<string, LogEntry[]>>({});

  const initialSectionId = () => {
    const hash = window.location.hash.replace(/^#/, "");
    return SECTIONS.some((section) => section.id === hash)
      ? hash
      : SECTIONS[0].id;
  };
  let activeId = $state(initialSectionId());
  let shellHost = $state<HTMLElement>();
  const shellIds = ["dialog", "drawer", "tooltip", "popover", "menu", "menubar", "breadcrumb", "contextmenu", "toast"];
  const shellExample = (node: HTMLElement, params: any) => {
    mountShellExample(node, params.id, params.config);
    return {
      update(next: any) {
        mountShellExample(node, next.id, next.config);
      },
    };
  };
  $effect(() => {
    if (shellHost) setupShellDemo(shellHost, config["app-shell"].items);
  });
  const activeSection = $derived(
    SECTIONS.find((section) => section.id === activeId) ?? SECTIONS[0]
  );
  const visibleSections = $derived(
    SECTIONS.filter((section) => section.id === activeId)
  );
  const selectSection = (id: string) => {
    activeId = id;
    history.replaceState(null, "", `#${id}`);
  };
  const sectionIndex = (section: any) => SECTIONS.indexOf(section);

  $effect(() => {
    document.documentElement.setAttribute("data-framework", "svelte");
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  });

  const setOption = (sectionId: string, key: string, value: any) => {
    config = { ...config, [sectionId]: { ...config[sectionId], [key]: value } };
  };

  const append = (sectionId: string, name: string, detail: any) => {
    const entry: LogEntry = {
      time: new Date().toLocaleTimeString(),
      name,
      detail: JSON.stringify(detail ?? null),
    };
    logs = {
      ...logs,
      [sectionId]: [entry, ...(logs[sectionId] ?? [])].slice(0, 40),
    };
  };

  const handleValue = (section: any, event: CustomEvent) => {
    const detail = event.detail;
    const next =
      section.model === "checked"
        ? detail?.checked
        : detail?.value !== undefined
          ? detail.value
          : detail;
    values = { ...values, [section.id]: next };
    append(section.id, "valueChange", detail);
  };

  const modelProps = (section: any) => {
    if (section.model === "value") return { value: values[section.id] };
    if (section.model === "checked") return { checked: values[section.id] };
    return {};
  };

  const virtualItems = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      label: `Item ${index + 1}`,
      value: index + 1,
    }));

  const scrollerAction = (node: any, value: any) => {
    const apply = (next: any) => {
      node.scrollerHeight = next.scrollerHeight;
      node.itemSize = Number(next.itemSize);
      const customItems = next.items;
      node.items =
        Array.isArray(customItems) && customItems.length
          ? customItems
          : virtualItems(Number(next.itemCount));
    };
    apply(value);
    return { update: apply };
  };

  const propsFor = (section: any) => {
    const props: any = { ...config[section.id], ...modelProps(section) };
    if (section.id === "virtual-scroller") {
      const customItems = config["virtual-scroller"].items;
      props.items =
        Array.isArray(customItems) && customItems.length
          ? customItems
          : virtualItems(Number(config["virtual-scroller"].itemCount));
    }
    return props;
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

  onMount(() => {
    const view = document.querySelector("any-tab-view");
    const handler = () => {
      window.setTimeout(() => {
        const current = document.querySelector("any-tab-view") as any;
        append("tab-view", "activeIndex", current?.activeIndex ?? 0);
      }, 60);
    };
    view?.addEventListener("click", handler);
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (SECTIONS.some((section) => section.id === hash)) {
        activeId = hash;
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => {
      view?.removeEventListener("click", handler);
      window.removeEventListener("hashchange", onHashChange);
    };
  });
</script>

<div class="site">
  <header class="site-header">
    <div class="brand">
      <span class="brand-mark">ANY</span>
      <span class="brand-name">ANYWHERE<span>UI</span></span>
      <span class="framework-badge">Svelte</span>
    </div>
    <div class="header-actions">
      <a class="back-link" href="../">← Examples</a>
      <label class="theme-select">
        Theme
        <select bind:value={theme}>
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

  <section class="hero">
    <div>
      <div class="eyebrow">AnywhereUI × Svelte</div>
      <h1>Every component.<br /><em>Svelte native</em> feel.</h1>
      <p>
        One playground for all 32 AnywhereUI components with the Svelte bindings: every option is
        live, every event is logged, and the same design language continues across the other
        frameworks.
      </p>
      <div class="hero-meta">
        <span class="chip"><strong>32</strong> components</span>
        <span class="chip">Svelte <strong>5</strong></span>
        <span class="chip">@anywhere-ui/svelte</span>
        <span class="chip">v{APP_VERSION}</span>
      </div>
    </div>
    <aside class="hero-card">
      <h2>Active component</h2>
      <div class="section-list">
        <strong>{activeSection.title}</strong>
        <p>{activeSection.description}</p>
        <code>&lt;{activeSection.tag}&gt;</code>
      </div>
    </aside>
  </section>

  <nav class="component-nav">
    {#each SECTIONS as section (section.id)}
      <a
        href={`#${section.id}`}
        class:active={activeId === section.id}
        onclick={(event) => {
          event.preventDefault();
          selectSection(section.id);
        }}>{section.title}</a
      >
    {/each}
  </nav>

  <main class="sections">
    {#each visibleSections as section (section.id)}
      {@const Comp = components[section.id]}
      <section class="component" id={section.id}>
        <header class="component-head">
          <div class="component-title">
            <span class="component-index">{String(sectionIndex(section) + 1).padStart(2, "0")}</span>
            <h2>{section.title}</h2>
          </div>
          <code class="component-tag">&lt;{section.tag}&gt;</code>
        </header>
        <div class="component-body">
          <div class="preview">
            <div class="preview-inner">
              {#if section.id === "tab-view"}
                <Comp
                  {...propsFor(section)}
                  onValueChange={(event) => handleValue(section, event)}
                  onAOnClick={(event) => append(section.id, "aOnClick", event.detail ?? {})}
                >
                  <AnyTabPanel header="Overview">
                    <p class="preview-description">The first panel with any content.</p>
                  </AnyTabPanel>
                  <AnyTabPanel header="Details" disabled={config["tab-view"].disableSecond}>
                    <p class="preview-description">The second panel.</p>
                  </AnyTabPanel>
                  <AnyTabPanel header="Notes">
                    <p class="preview-description">The third panel.</p>
                  </AnyTabPanel>
                </Comp>
              {:else if section.id === "ripple-effect"}
                <div
                  class="ripple-host"
                  role="button"
                  tabindex="0"
                  onclick={() => append(section.id, "aOnClick", { type: config["ripple-effect"].type })}
                  onkeydown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      append(section.id, "aOnClick", { type: config["ripple-effect"].type });
                    }
                  }}
                >
                  Click me
                  <AnyRippleEffect type={config["ripple-effect"].type} />
                </div>
              {:else if section.id === "autocomplete"}
                <AnyAutocomplete
                  {...propsFor(section)}
                  onValueChange={(event) => handleValue(section, event)}
                  onAOnQuery={(event) => append(section.id, "aOnQuery", event.detail)}
                />
              {:else if section.id === "tag"}
                <Comp {...propsFor(section)} />
              {:else if section.id === "chip"}
                <Comp
                  {...propsFor(section)}
                  onAOnRemove={(event) => {
                    // Keep the chip in the playground; only log the event.
                    event.preventDefault();
                    append(section.id, "aOnRemove", { label: event.detail?.label });
                  }}
                />
              {:else if section.id === "slider"}
                <Comp
                  {...propsFor(section)}
                  onValueChange={(event) => handleValue(section, event)}
                  onSlideEnd={(event) => append(section.id, "slideEnd", event.detail)}
                />
              {:else if section.id === "badge"}
                <Comp {...config.badge} />
              {:else if section.id === "date-picker"}
                <AnyDatePicker
                  {...propsFor(section)}
                  onValueChange={(event) => handleValue(section, event)}
                  onVisibleChange={(event) => append(section.id, "visibleChange", event.detail)}
                />
              {:else if section.id === "tree"}
                <AnyTree
                  {...propsFor(section)}
                  onNodeSelect={(event) => append(section.id, "nodeSelect", event.detail)}
                  onNodeExpand={(event) => append(section.id, "nodeExpand", event.detail)}
                  onTreeSelectionChange={(event) => append(section.id, "treeSelectionChange", event.detail)}
                />
              {:else if section.id === "data-table"}
                <AnyDataTable
                  {...propsFor(section)}
                  onSortChange={(event) => append(section.id, "sortChange", event.detail)}
                  onRowSelectionChange={(event) => append(section.id, "rowSelectionChange", event.detail)}
                  onPageChange={(event) => append(section.id, "pageChange", event.detail)}
                  onAOnSelectionClear={(event) => append(section.id, "aOnSelectionClear", event.detail)}
                  onFilterChange={(event) => append(section.id, "filterChange", event.detail)}
                  onColumnVisibilityChange={(event) => append(section.id, "columnVisibilityChange", event.detail)}
                  onLazyLoad={(event) => append(section.id, "lazyLoad", event.detail)}
                  onStateRestore={(event) => append(section.id, "stateRestore", event.detail)}
                  onRowClick={(event) => append(section.id, "rowClick", event.detail)}
                  onRowDblClick={(event) => append(section.id, "rowDblClick", event.detail)}
                  onRowContextMenu={(event) => append(section.id, "rowContextMenu", event.detail)}
                  onCellSelectionChange={(event) => append(section.id, "cellSelectionChange", event.detail)}
                  onRowToggle={(event) => append(section.id, "rowToggle", event.detail)}
                  onRowGroupToggle={(event) => append(section.id, "rowGroupToggle", event.detail)}
                  onRowReorder={(event) => append(section.id, "rowReorder", event.detail)}
                  onColumnResize={(event) => append(section.id, "columnResize", event.detail)}
                  onColumnReorder={(event) => append(section.id, "columnReorder", event.detail)}
                  onEditInit={(event) => append(section.id, "editInit", event.detail)}
                  onEditComplete={(event) => append(section.id, "editComplete", event.detail)}
                  onEditCancel={(event) => append(section.id, "editCancel", event.detail)}
                  onVirtualRangeChange={(event) => append(section.id, "virtualRangeChange", event.detail)}
                />
              {:else if section.id === "paginator"}
                <AnyPaginator
                  {...propsFor(section)}
                  onPageChange={(event) => append(section.id, "pageChange", event.detail)}
                />
              {:else if section.id === "accordion"}
                <AnyAccordion
                  {...propsFor(section)}
                  onAOnToggle={(event) => append(section.id, "aOnToggle", event.detail)}
                >
                  <AnyAccordionPanel header="First panel">The first panel content.</AnyAccordionPanel>
                  <AnyAccordionPanel header="Second panel">The second panel content.</AnyAccordionPanel>
                  <AnyAccordionPanel header="Third panel">The third panel content.</AnyAccordionPanel>
                </AnyAccordion>
              {:else if section.id === "confirm-dialog"}
                <button
                  class="demo-button"
                  type="button"
                  onclick={() => {
                    config = {
                      ...config,
                      "confirm-dialog": { ...config["confirm-dialog"], visible: true },
                    };
                    append(section.id, "visibleChange", true);
                  }}>Open confirm</button>
                <AnyConfirmDialog
                  {...propsFor(section)}
                  onAccept={(event) => append(section.id, "accept", event.detail)}
                  onReject={(event) => append(section.id, "reject", event.detail)}
                  onVisibleChange={(event) => {
                    append(section.id, "visibleChange", event.detail);
                    config = {
                      ...config,
                      "confirm-dialog": { ...config["confirm-dialog"], visible: event.detail },
                    };
                  }}
                />
              {:else if section.id === "skeleton"}
                <AnySkeleton {...propsFor(section)} />
              {:else if section.id === "progress-bar"}
                <AnyProgressBar {...propsFor(section)} />
              {:else if shellIds.includes(section.id)}
                <div class="shell-example-host" use:shellExample={{ id: section.id, config: config[section.id] }}></div>
              {:else if section.id === "app-shell"}
                <div class="shell-example-host" bind:this={shellHost}>{@html SHELL_MARKUP}</div>
              {:else if section.id === "virtual-scroller"}
                <any-virtual-scroller use:scrollerAction={config["virtual-scroller"]}>
                  <div slot="item">#=item.label#</div>
                </any-virtual-scroller>
              {:else}
                <Comp
                  {...propsFor(section)}
                  onValueChange={(event) => handleValue(section, event)}
                  onAOnClick={(event) => append(section.id, "aOnClick", event.detail ?? {})}
                >
                  {#if section.id === "radio-button"}
                    <AnyRadioButton
                      name="framework"
                      value="angular"
                      label="Angular"
                      disabled={config["radio-button"].disabled}
                    />
                    <AnyRadioButton
                      name="framework"
                      value="vue"
                      label="Vue"
                      disabled={config["radio-button"].disabled}
                    />
                    <AnyRadioButton
                      name="framework"
                      value="svelte"
                      label="Svelte"
                      disabled={config["radio-button"].disabled}
                    />
                  {/if}
                </Comp>
              {/if}
            </div>
            <p class="preview-description">{section.description}</p>
            {#if section.model !== "none"}
              <div class="state-line">
                bound value: <strong>{displayValue(section)}</strong>
              </div>
            {/if}
          </div>

          <aside class="panel">
            <div>
              <h3 class="panel-title">Options</h3>
              <div class="controls">
                {#each section.options as option (option.key)}
                  <label class="control">
                    <span>{option.key}{option.type === "json" ? " (JSON)" : ""}</span>
                    {#if option.type === "toggle"}
                      <input
                        type="checkbox"
                        checked={!!config[section.id][option.key]}
                        onchange={(event) =>
                          setOption(section.id, option.key, event.currentTarget.checked)}
                      />
                    {:else if option.type === "select"}
                      <select
                        value={config[section.id][option.key]}
                        onchange={(event) =>
                          setOption(section.id, option.key, event.currentTarget.value)}
                      >
                        {#each option.choices as choice (choice)}
                          <option value={choice}>{choice || "(default)"}</option>
                        {/each}
                      </select>
                    {:else if option.type === "number"}
                      <input
                        type="number"
                        value={config[section.id][option.key]}
                        min={option.min}
                        max={option.max}
                        step={option.step}
                        onchange={(event) =>
                          setOption(section.id, option.key, Number(event.currentTarget.value))}
                      />
                    {:else if option.type === "json"}
                      <textarea
                        class="control-json"
                        rows="3"
                        value={formatOptionValue(option, config[section.id][option.key])}
                        oninput={(event) =>
                          setOption(
                            section.id,
                            option.key,
                            parseOptionValue(option, event.currentTarget.value)
                          )}
                      ></textarea>
                    {:else}
                      <input
                        type="text"
                        value={config[section.id][option.key]}
                        oninput={(event) =>
                          setOption(section.id, option.key, event.currentTarget.value)}
                      />
                    {/if}
                  </label>
                {/each}
              </div>
            </div>

            <div class="debug">
              <div class="debug-head">
                <h3 class="panel-title">Events</h3>
                <button
                  type="button"
                  onclick={() => (logs = { ...logs, [section.id]: [] })}
                >
                  clear
                </button>
              </div>
              <div class="event-log">
                {#if !(logs[section.id]?.length)}
                  <div class="event-empty">interact with the component…</div>
                {:else}
                  {#each logs[section.id] as entry, logIndex (`${entry.time}-${logIndex}`)}
                    <div class="event-row">
                      <span class="event-time">{entry.time}</span>
                      <span class="event-name">{entry.name}</span>
                      <span class="event-detail">{entry.detail}</span>
                    </div>
                  {/each}
                {/if}
              </div>
            </div>
          </aside>
        </div>
      </section>
    {/each}
  </main>

  <footer class="chapter-footer">
    <span>AnywhereUI × Svelte · all components, options and events in one page.</span>
    <a href="https://github.com/adaleks/anywhere-ui" target="_blank" rel="noreferrer">GitHub ↗</a>
  </footer>
</div>
