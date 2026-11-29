<script lang="ts">
  import { onMount } from "svelte";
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
  } from "@anywhere-ui/svelte";

  const options = (values: string[]) =>
    values.map((value) => ({ label: value, value }));

  const FRAMEWORKS = options(["Angular", "React", "Vue", "Svelte"]);
  const CITIES = options(["New York", "Rome", "London", "Istanbul", "Paris"]);
  const LANGUAGES = options(["TypeScript", "JavaScript", "CSS", "HTML", "Go"]);
  const VIRTUAL_ITEMS = Array.from({ length: 100 }, (_, index) => ({
    label: `Item ${index + 1}`,
    value: index + 1,
  }));

  const labelOf = (value: any) =>
    value && typeof value === "object" ? value.label ?? value.value : value;

  let theme = $state("");
  let clicks = $state(0);
  let text = $state("");
  let textarea = $state("");
  let number = $state(5);
  let switchChecked = $state(true);
  let checkboxChecked = $state(true);
  let radio = $state("angular");
  let dropdown = $state<any>(null);
  let listbox = $state<any>(null);
  let multiselect = $state<any[]>([]);
  let tab = $state("One");

  $effect(() => {
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  });

  onMount(() => {
    const view = document.querySelector("any-tab-view");
    const handler = () => {
      window.setTimeout(() => {
        const current = document.querySelector("any-tab-view") as any;
        const labels = ["One", "Two", "Three"];
        tab = labels[current?.activeIndex ?? 0] ?? "One";
      }, 50);
    };
    view?.addEventListener("click", handler);
    return () => view?.removeEventListener("click", handler);
  });
</script>

<div class="shell">
  <header>
    <div class="brand"><span>ANY</span>WHEREUI · Svelte</div>
    <label class="theme-select">
      Theme
      <select bind:value={theme}>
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

  <h1>All components with the Svelte bindings</h1>
  <p class="lead">
    Every component comes from <code>@anywhere-ui/svelte</code>; the outputs show the values from
    the Svelte bindings.
  </p>

  <div class="grid">
    <section class="card">
      <h2>Button</h2>
      <div class="row">
        <AnyButton
          label="Primary"
          icon="fa-solid:arrow-right"
          iconPos="right"
          onAOnClick={() => (clicks += 1)}
        />
        <AnyButton label="Outlined" styleClass="any-button-outlined" />
        <AnyButton label="Disabled" disabled />
      </div>
      <output class="output">clicks: {clicks}</output>
    </section>

    <section class="card">
      <h2>InputText</h2>
      <div class="stack">
        <AnyInputText label="Name" floatLabel bind:value={text} />
        <AnyInputText placeholder="Disabled" disabled />
        <AnyInputText placeholder="Readonly" readonly />
      </div>
      <output class="output">value: {text || "—"}</output>
    </section>

    <section class="card">
      <h2>InputTextarea</h2>
      <div class="stack">
        <AnyInputTextarea
          rows={3}
          autoResize
          placeholder="Message"
          bind:value={textarea}
        />
        <AnyInputTextarea rows={2} disabled placeholder="Disabled" />
      </div>
      <output class="output">value: {textarea || "—"}</output>
    </section>

    <section class="card">
      <h2>InputNumber</h2>
      <AnyInputNumber
        bind:value={number}
        showButtons
        min={0}
        max={100}
        step={5}
      />
      <output class="output">value: {number}</output>
    </section>

    <section class="card">
      <h2>InputSwitch</h2>
      <div class="stack">
        <AnyInputSwitch bind:checked={switchChecked} />
        <AnyInputSwitch disabled />
      </div>
      <output class="output">checked: {switchChecked}</output>
    </section>

    <section class="card">
      <h2>Checkbox</h2>
      <div class="stack">
        <AnyCheckbox binary label="Accept terms" bind:checked={checkboxChecked} />
        <AnyCheckbox binary label="Disabled" disabled />
      </div>
      <output class="output">checked: {checkboxChecked}</output>
    </section>

    <section class="card">
      <h2>RadioButton</h2>
      <AnyRadioGroup name="framework" bind:value={radio}>
        <AnyRadioButton name="framework" value="angular" label="Angular" />
        <AnyRadioButton name="framework" value="vue" label="Vue" />
      </AnyRadioGroup>
      <output class="output">value: {radio || "—"}</output>
    </section>

    <section class="card">
      <h2>Dropdown</h2>
      <AnyDropdown
        placeholder="Select a framework"
        filter
        showClear
        options={FRAMEWORKS}
        bind:value={dropdown}
      />
      <output class="output">value: {labelOf(dropdown) ?? "—"}</output>
    </section>

    <section class="card">
      <h2>Listbox</h2>
      <AnyListbox filter options={CITIES} bind:value={listbox} />
      <output class="output">value: {labelOf(listbox) ?? "—"}</output>
    </section>

    <section class="card">
      <h2>MultiSelect</h2>
      <AnyMultiselect
        placeholder="Select languages"
        filter
        showClear
        showToggleAll
        options={LANGUAGES}
        bind:value={multiselect}
      />
      <output class="output">
        value: {multiselect.map(labelOf).join(", ") || "—"}
      </output>
    </section>

    <section class="card">
      <h2>TabView</h2>
      <AnyTabView>
        <AnyTabPanel header="One"><p class="muted">First panel</p></AnyTabPanel>
        <AnyTabPanel header="Two"><p class="muted">Second panel</p></AnyTabPanel>
        <AnyTabPanel header="Three"><p class="muted">Third panel</p></AnyTabPanel>
      </AnyTabView>
      <output class="output">active: {tab}</output>
    </section>

    <section class="card">
      <h2>VirtualScroller</h2>
      <AnyVirtualScroller
        scrollerHeight="180px"
        itemSize={32}
        items={VIRTUAL_ITEMS}
      />
      <output class="output">items: {VIRTUAL_ITEMS.length}</output>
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
    Rendered with @anywhere-ui/svelte · all 14 components, with the live values from the Svelte
    bindings.
  </footer>
</div>
