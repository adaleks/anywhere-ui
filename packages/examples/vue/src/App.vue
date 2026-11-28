<script setup lang="ts">
import { onMounted, ref, watchEffect } from "vue";
import {
  AnyBadge,
  AnyButton,
  AnyCheckbox,
  AnyDropdown,
  AnyInputNumber,
  AnyInputSwitch,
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

const options = (values: string[]) => values.map((value) => ({ label: value, value }));
const FRAMEWORKS = options(["Angular", "React", "Vue", "Vanilla"]);
const CITIES = options(["New York", "Rome", "London", "Istanbul", "Paris"]);
const LANGUAGES = options(["TypeScript", "JavaScript", "CSS", "HTML", "Go"]);
const VIRTUAL_ITEMS = Array.from({ length: 100 }, (_, index) => ({
  label: `Item ${index + 1}`,
  value: index + 1,
}));
const labelOf = (value: any) =>
  value && typeof value === "object" ? value.label ?? value.value : value;

const theme = ref("");
const clicks = ref(0);
const text = ref("");
const textarea = ref("");
const number = ref(5);
const switchChecked = ref(true);
const checkboxChecked = ref(true);
const radio = ref("angular");
const dropdown = ref<any>(null);
const listbox = ref<any>(null);
const multiselect = ref<any[]>([]);
const tab = ref("One");
const tabRef = ref<HTMLElement | null>(null);
const scrollerRef = ref<any>(null);
const dropdownRef = ref<any>(null);
const listboxRef = ref<any>(null);
const multiselectRef = ref<any>(null);

watchEffect(() => {
  if (theme.value) {
    document.documentElement.setAttribute("data-theme", theme.value);
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
});

const elementOf = (reference: any) => reference?.$el ?? reference;

onMounted(() => {
  const dropdown = elementOf(dropdownRef.value);
  if (dropdown) dropdown.options = FRAMEWORKS;
  const listbox = elementOf(listboxRef.value);
  if (listbox) listbox.options = CITIES;
  const multiselect = elementOf(multiselectRef.value);
  if (multiselect) multiselect.options = LANGUAGES;
  const scroller = elementOf(scrollerRef.value);
  if (scroller) {
    scroller.setAttribute("scroller-height", "180px");
    scroller.setAttribute("item-size", "32");
    scroller.innerHTML = '<div slot="item">#=item.label#</div>';
    scroller.items = VIRTUAL_ITEMS;
  }
});

const onTabClick = () => {
  window.setTimeout(() => {
    const labels = ["One", "Two", "Three"];
    const view = tabRef.value?.querySelector("any-tab-view") as any;
    tab.value = labels[view?.activeIndex ?? 0] ?? "One";
  }, 50);
};
</script>

<template>
  <div class="shell">
    <header>
      <div class="brand"><span>ANY</span>WHEREUI · Vue</div>
      <label class="theme-select">
        Theme
        <select v-model="theme">
          <option value="">Violet (default)</option>
          <option value="anywhere-default-dark-violet">Violet dark</option>
          <option value="anywhere-default-light-purple">Purple light</option>
          <option value="anywhere-default-dark-purple">Purple dark</option>
          <option value="bootstrap4-light-blue">Bootstrap light blue</option>
          <option value="bootstrap4-light-purple">Bootstrap light purple</option>
          <option value="bootstrap4-dark-blue">Bootstrap dark blue</option>
          <option value="bootstrap4-dark-purple">Bootstrap dark purple</option>
        </select>
      </label>
    </header>

    <h1>All components with the Vue bindings</h1>
    <p class="lead">
      Every component comes from <code>@anywhere-ui/vue</code>; the outputs show the values received
      through the wrapper events.
    </p>

    <div class="grid">
      <section class="card">
        <h2>Button</h2>
        <div class="row">
          <AnyButton
            label="Primary"
            icon="fa-solid:arrow-right"
            icon-pos="right"
            @aOnClick="clicks++"
          />
          <AnyButton label="Outlined" style-class="any-button-outlined" />
          <AnyButton label="Disabled" :disabled="true" />
        </div>
        <output class="output">clicks: {{ clicks }}</output>
      </section>

      <section class="card">
        <h2>InputText</h2>
        <div class="stack">
          <AnyInputText
            label="Name"
            :float-label="true"
            :value="text"
            @valueChange="text = $event.detail ?? ''"
          />
          <AnyInputText placeholder="Disabled" :disabled="true" />
          <AnyInputText placeholder="Readonly" :readonly="true" />
        </div>
        <output class="output">value: {{ text || "—" }}</output>
      </section>

      <section class="card">
        <h2>InputTextarea</h2>
        <div class="stack">
          <AnyInputTextarea
            :rows="3"
            :auto-resize="true"
            placeholder="Message"
            :value="textarea"
            @valueChange="textarea = $event.detail?.value ?? ''"
          />
          <AnyInputTextarea :rows="2" :disabled="true" placeholder="Disabled" />
        </div>
        <output class="output">value: {{ textarea || "—" }}</output>
      </section>

      <section class="card">
        <h2>InputNumber</h2>
        <AnyInputNumber
          :value="number"
          :show-buttons="true"
          :min="0"
          :max="100"
          :step="5"
          @valueChange="number = $event.detail?.value ?? 0"
        />
        <output class="output">value: {{ number }}</output>
      </section>

      <section class="card">
        <h2>InputSwitch</h2>
        <div class="stack">
          <AnyInputSwitch
            :checked="switchChecked"
            @valueChange="switchChecked = !!$event.detail?.checked"
          />
          <AnyInputSwitch :disabled="true" />
        </div>
        <output class="output">checked: {{ switchChecked }}</output>
      </section>

      <section class="card">
        <h2>Checkbox</h2>
        <div class="stack">
          <AnyCheckbox
            :binary="true"
            label="Accept terms"
            :checked="checkboxChecked"
            @valueChange="checkboxChecked = !!$event.detail?.checked"
          />
          <AnyCheckbox :binary="true" label="Disabled" :disabled="true" />
        </div>
        <output class="output">checked: {{ checkboxChecked }}</output>
      </section>

      <section class="card">
        <h2>RadioButton</h2>
        <AnyRadioGroup
          name="framework"
          :value="radio"
          @valueChange="radio = $event.detail?.value ?? ''"
        >
          <AnyRadioButton name="framework" value="angular" label="Angular" />
          <AnyRadioButton name="framework" value="vue" label="Vue" />
        </AnyRadioGroup>
        <output class="output">value: {{ radio || "—" }}</output>
      </section>

      <section class="card">
        <h2>Dropdown</h2>
        <AnyDropdown
          placeholder="Select a framework"
          :filter="true"
          :show-clear="true"
          ref="dropdownRef"
          @valueChange="dropdown = $event.detail?.value ?? null"
        />
        <output class="output">value: {{ labelOf(dropdown) ?? "—" }}</output>
      </section>

      <section class="card">
        <h2>Listbox</h2>
        <AnyListbox
          :filter="true"
          ref="listboxRef"
          @valueChange="listbox = $event.detail?.value ?? null"
        />
        <output class="output">value: {{ labelOf(listbox) ?? "—" }}</output>
      </section>

      <section class="card">
        <h2>MultiSelect</h2>
        <AnyMultiselect
          placeholder="Select languages"
          :filter="true"
          :show-clear="true"
          :show-toggle-all="true"
          ref="multiselectRef"
          @valueChange="multiselect = $event.detail?.value ?? []"
        />
        <output class="output">
          value: {{ multiselect.map(labelOf).join(", ") || "—" }}
        </output>
      </section>

      <section class="card">
        <h2>TabView</h2>
        <div ref="tabRef" @click="onTabClick">
          <AnyTabView>
            <AnyTabPanel header="One"><p class="muted">First panel</p></AnyTabPanel>
            <AnyTabPanel header="Two"><p class="muted">Second panel</p></AnyTabPanel>
            <AnyTabPanel header="Three"><p class="muted">Third panel</p></AnyTabPanel>
          </AnyTabView>
        </div>
        <output class="output">active: {{ tab }}</output>
      </section>

      <section class="card">
        <h2>VirtualScroller</h2>
        <AnyVirtualScroller ref="scrollerRef" scroller-height="180px" :item-size="32" />
        <output class="output">items: {{ VIRTUAL_ITEMS.length }}</output>
      </section>

      <section class="card">
        <h2>Badge</h2>
        <div class="row">
          <AnyBadge value="New" severity="success" />
          <AnyBadge value="Stable" />
          <AnyBadge value="Beta" severity="warning" size="lg" />
        </div>
      </section>

      <section class="card">
        <h2>RippleEffect</h2>
        <div class="ripple-box">
          Click me
          <AnyRippleEffect />
        </div>
      </section>
    </div>

    <footer>
      Rendered with @anywhere-ui/vue · all 14 components, with the live values from their events.
    </footer>
  </div>
</template>
