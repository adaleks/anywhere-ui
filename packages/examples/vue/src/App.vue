<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch, watchEffect } from "vue";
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
} from "@anywhere-ui/vue";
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
  autocomplete: AnyAutocomplete,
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
};

type LogEntry = { time: string; name: string; detail: string };

const theme = ref("anywhere-default-dark-violet");
const config = ref<any>(defaultConfig());
const values = ref<any>(defaultValues());
const logs = ref<Record<string, LogEntry[]>>({});

const initialSectionId = () => {
  const hash = window.location.hash.replace(/^#/, "");
  return SECTIONS.some((section) => section.id === hash) ? hash : SECTIONS[0].id;
};
const activeId = ref(initialSectionId());
const activeSection = computed(
  () => SECTIONS.find((section) => section.id === activeId.value) ?? SECTIONS[0]
);
const visibleSections = computed(() =>
  SECTIONS.filter((section) => section.id === activeId.value)
);
const selectSection = (id: string) => {
  activeId.value = id;
  history.replaceState(null, "", `#${id}`);
};
const onHashChange = () => {
  const hash = window.location.hash.replace(/^#/, "");
  if (SECTIONS.some((section) => section.id === hash)) {
    activeId.value = hash;
  }
};
const sectionIndex = (section: any) => SECTIONS.indexOf(section);
const shellMarkup = SHELL_MARKUP;
const shellIds = ["dialog", "drawer", "tooltip", "popover", "menu", "menubar", "breadcrumb", "contextmenu", "toast", "paginator", "data-table", "date-picker", "tree", "accordion", "confirm-dialog", "skeleton", "progress-bar"];

watchEffect(() => {
  document.documentElement.setAttribute("data-framework", "vue");
  if (theme.value) {
    document.documentElement.setAttribute("data-theme", theme.value);
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
});

const applyArrayProps = () => {
  document.querySelectorAll("any-dropdown").forEach((element: any) => {
    element.options = config.value["dropdown"].options;
  });
  document.querySelectorAll("any-listbox").forEach((element: any) => {
    element.options = config.value["listbox"].options;
  });
  document.querySelectorAll("any-multiselect").forEach((element: any) => {
    element.options = config.value["multiselect"].options;
  });
};

onMounted(() => {
  document.documentElement.setAttribute("data-framework", "vue");
  applyArrayProps();
  window.addEventListener("hashchange", onHashChange);
});

onUnmounted(() => window.removeEventListener("hashchange", onHashChange));

watch(config, () => nextTick(() => applyArrayProps()), { deep: true });

const setOption = (sectionId: string, key: string, value: any) => {
  config.value = {
    ...config.value,
    [sectionId]: { ...config.value[sectionId], [key]: value },
  };
};

const append = (sectionId: string, name: string, detail: any) => {
  const entry: LogEntry = {
    time: new Date().toLocaleTimeString(),
    name,
    detail: JSON.stringify(detail ?? null),
  };
  logs.value = {
    ...logs.value,
    [sectionId]: [entry, ...(logs.value[sectionId] ?? [])].slice(0, 40),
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
  values.value = { ...values.value, [section.id]: next };
  append(section.id, "valueChange", detail);
};

const listeners = (section: any) => ({
  valueChange: (event: CustomEvent) => handleValue(section, event),
  aOnClick: (event: CustomEvent) => append(section.id, "aOnClick", event.detail ?? {}),
  ...(section.id === "chip"
    ? {
        aOnRemove: (event: CustomEvent) => {
          // Keep the chip in the playground; only log the event.
          event.preventDefault();
          append(section.id, "aOnRemove", { label: event.detail?.label });
        },
      }
    : {}),
  ...(section.id === "slider"
    ? { slideEnd: (event: CustomEvent) => append(section.id, "slideEnd", event.detail ?? {}) }
    : {}),
});

const modelProps = (section: any) => {
  if (section.model === "value") return { value: values.value[section.id] };
  if (section.model === "checked") return { checked: values.value[section.id] };
  return {};
};

const virtualItems = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    label: `Item ${index + 1}`,
    value: index + 1,
  }));

const propsFor = (section: any) => {
  const props: any = { ...config.value[section.id], ...modelProps(section) };
  // Array props are assigned as DOM properties in applyArrayProps(); Vue's
  // custom-element proxies would otherwise serialize them as attributes.
  if (section.id === "dropdown" || section.id === "listbox" || section.id === "multiselect") {
    delete props.options;
  }
  if (section.id === "virtual-scroller") {
    const customItems = config.value["virtual-scroller"].items;
    props.items =
      Array.isArray(customItems) && customItems.length
        ? customItems
        : virtualItems(Number(config.value["virtual-scroller"].itemCount));
  }
  return props;
};

const displayValue = (section: any) => {
  if (section.model === "checked") return String(values.value[section.id]);
  if (section.model === "value") {
    const value = values.value[section.id];
    if (Array.isArray(value)) return labelsOf(value) || "—";
    return labelOf(value) ?? "—";
  }
  return "";
};

const logTab = (section: any) => {
  window.setTimeout(() => {
    const view = document.querySelector("any-tab-view") as any;
    append(section.id, "activeIndex", view?.activeIndex ?? 0);
  }, 60);
};
</script>

<template>
  <div class="site">
    <header class="site-header">
      <div class="brand">
        <span class="brand-mark">ANY</span>
        <span class="brand-name">ANYWHERE<span>UI</span></span>
        <span class="framework-badge">Vue</span>
      </div>
      <div class="header-actions">
        <a class="back-link" href="../">← Examples</a>
        <label class="theme-select">
          Theme
          <select v-model="theme">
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
        <div class="eyebrow">AnywhereUI × Vue</div>
        <h1>Every component.<br /><em>Vue native</em> feel.</h1>
        <p>
          One playground for all 32 AnywhereUI components with the Vue bindings: every option is
          live, every event is logged, and the same design language continues across the other
          frameworks.
        </p>
        <div class="hero-meta">
          <span class="chip"><strong>32</strong> components</span>
          <span class="chip">Vue <strong>3.5</strong></span>
          <span class="chip">@anywhere-ui/vue</span>
          <span class="chip">v{{ APP_VERSION }}</span>
        </div>
      </div>
      <aside class="hero-card">
        <h2>Active component</h2>
        <div class="section-list">
          <strong>{{ activeSection.title }}</strong>
          <p>{{ activeSection.description }}</p>
          <code>&lt;{{ activeSection.tag }}&gt;</code>
        </div>
      </aside>
    </section>

    <nav class="component-nav">
      <a
        v-for="section in SECTIONS"
        :key="section.id"
        :href="`#${section.id}`"
        :class="{ active: activeId === section.id }"
        @click.prevent="selectSection(section.id)"
      >
        {{ section.title }}
      </a>
    </nav>

    <main class="sections">
      <section
        v-for="section in visibleSections"
        :id="section.id"
        :key="section.id"
        class="component"
      >
        <header class="component-head">
          <div class="component-title">
            <span class="component-index">{{ String(sectionIndex(section) + 1).padStart(2, "0") }}</span>
            <h2>{{ section.title }}</h2>
          </div>
          <code class="component-tag">&lt;{{ section.tag }}&gt;</code>
        </header>
        <div class="component-body">
          <div class="preview">
            <div class="preview-inner">
              <div
                v-if="section.id === 'tab-view'"
                style="width: 100%"
                @click="logTab(section)"
              >
                <component
                  :is="components[section.id]"
                  v-bind="propsFor(section)"
                  v-on="listeners(section)"
                >
                  <AnyTabPanel header="Overview">
                    <p class="preview-description">The first panel with any content.</p>
                  </AnyTabPanel>
                  <AnyTabPanel header="Details" :disabled="config['tab-view'].disableSecond">
                    <p class="preview-description">The second panel.</p>
                  </AnyTabPanel>
                  <AnyTabPanel header="Notes">
                    <p class="preview-description">The third panel.</p>
                  </AnyTabPanel>
                </component>
              </div>

              <div
                v-else-if="section.id === 'ripple-effect'"
                class="ripple-host"
                @click="append(section.id, 'aOnClick', { type: config['ripple-effect'].type })"
              >
                Click me
                <AnyRippleEffect :type="config['ripple-effect'].type" />
              </div>

              <div
                v-else-if="shellIds.includes(section.id)"
                class="shell-example-host"
                :ref="(el) => mountShellExample(el, section.id, config[section.id])"
              ></div>
              <div
                v-else-if="section.id === 'app-shell'"
                class="shell-example-host"
                :ref="(el) => setupShellDemo(el, config['app-shell'].items)"
                v-html="shellMarkup"
              ></div>
              <component
                v-else-if="section.id === 'virtual-scroller'"
                :is="components['virtual-scroller']"
                v-bind="propsFor(section)"
                v-on="listeners(section)"
              >
                <div slot="item">#=item.label#</div>
              </component>

              <component
                v-else-if="section.id !== 'badge'"
                :is="components[section.id]"
                v-bind="propsFor(section)"
                v-on="listeners(section)"
              >
                <template v-if="section.id === 'radio-button'">
                  <AnyRadioButton
                    name="framework"
                    value="angular"
                    label="Angular"
                    :disabled="config['radio-button'].disabled"
                  />
                  <AnyRadioButton
                    name="framework"
                    value="vue"
                    label="Vue"
                    :disabled="config['radio-button'].disabled"
                  />
                  <AnyRadioButton
                    name="framework"
                    value="svelte"
                    label="Svelte"
                    :disabled="config['radio-button'].disabled"
                  />
                </template>
              </component>

              <AnyBadge v-else v-bind="config.badge" />
            </div>
            <p class="preview-description">{{ section.description }}</p>
            <div v-if="section.model !== 'none'" class="state-line">
              bound value: <strong>{{ displayValue(section) }}</strong>
            </div>
          </div>

          <aside class="panel">
            <div>
              <h3 class="panel-title">Options</h3>
              <div class="controls">
                <label v-for="option in section.options" :key="option.key" class="control">
                  <span>{{ option.key }}{{ option.type === 'json' ? ' (JSON)' : '' }}</span>
                  <input
                    v-if="option.type === 'toggle'"
                    type="checkbox"
                    :checked="!!config[section.id][option.key]"
                    @change="setOption(section.id, option.key, $event.target.checked)"
                  />
                  <select
                    v-else-if="option.type === 'select'"
                    :value="config[section.id][option.key]"
                    @change="setOption(section.id, option.key, $event.target.value)"
                  >
                    <option v-for="choice in option.choices" :key="choice" :value="choice">
                      {{ choice || "(default)" }}
                    </option>
                  </select>
                  <input
                    v-else-if="option.type === 'number'"
                    type="number"
                    :value="config[section.id][option.key]"
                    :min="option.min"
                    :max="option.max"
                    :step="option.step"
                    @change="setOption(section.id, option.key, Number($event.target.value))"
                  />
                  <textarea
                    v-else-if="option.type === 'json'"
                    class="control-json"
                    rows="3"
                    :value="formatOptionValue(option, config[section.id][option.key])"
                    @input="setOption(section.id, option.key, parseOptionValue(option, $event.target.value))"
                  ></textarea>
                  <input
                    v-else
                    type="text"
                    :value="config[section.id][option.key]"
                    @input="setOption(section.id, option.key, $event.target.value)"
                  />
                </label>
              </div>
            </div>

            <div class="debug">
              <div class="debug-head">
                <h3 class="panel-title">Events</h3>
                <button type="button" @click="logs = { ...logs, [section.id]: [] }">clear</button>
              </div>
              <div class="event-log">
                <div v-if="!(logs[section.id]?.length)" class="event-empty">
                  interact with the component…
                </div>
                <div v-for="(entry, logIndex) in logs[section.id]" :key="logIndex" class="event-row">
                  <span class="event-time">{{ entry.time }}</span>
                  <span class="event-name">{{ entry.name }}</span>
                  <span class="event-detail">{{ entry.detail }}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>

    <footer class="chapter-footer">
      <span>AnywhereUI × Vue · all components, options and events in one page.</span>
      <a href="https://github.com/adaleks/anywhere-ui" target="_blank" rel="noreferrer">GitHub ↗</a>
    </footer>
  </div>
</template>

