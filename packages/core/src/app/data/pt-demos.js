/**
 * Live Pass Through demos for the component docs.
 *
 * Each descriptor renders inside `<app-pt-demo>`: `html` is the initial
 * markup, `props` are assigned to the target element after insertion and
 * `selector` picks a nested target when the demo needs a wrapper.
 */
export const PT_DEMOS = {
  "any-button": {
    props: { label: "Save changes", icon: "fa-solid:check" },
  },
  "any-input-text": {
    props: { label: "Project name", value: "AnywhereUI" },
  },
  "any-input-textarea": {
    props: { label: "Description", value: "A short project description." },
  },
  "any-input-switch": {
    props: { checked: true },
  },
  "any-checkbox": {
    props: { label: "Accept terms", binary: true, checked: true },
  },
  "any-radio-group": {
    html: `
<any-radio-group value="one">
  <any-radio-button value="one" label="One"></any-radio-button>
  <any-radio-button value="two" label="Two"></any-radio-button>
</any-radio-group>
`,
    selector: "any-radio-group",
    props: { value: "one" },
  },
  "any-radio-button": {
    html: `
<any-radio-group value="one">
  <any-radio-button value="one" label="One"></any-radio-button>
  <any-radio-button value="two" label="Two"></any-radio-button>
</any-radio-group>
`,
    selector: "any-radio-button",
    props: { value: "one" },
  },
  "any-input-number": {
    props: { value: 42, showButtons: true },
  },
  "any-dropdown": {
    props: {
      placeholder: "Select a framework",
      optionLabel: "label",
      optionValue: "value",
      value: "react",
      options: [
        { label: "React", value: "react" },
        { label: "Vue", value: "vue" },
        { label: "Angular", value: "angular" },
        { label: "Svelte", value: "svelte" },
      ],
    },
  },
  "any-listbox": {
    props: {
      optionLabel: "label",
      optionValue: "value",
      value: "react",
      options: [
        { label: "React", value: "react" },
        { label: "Vue", value: "vue" },
        { label: "Angular", value: "angular" },
        { label: "Svelte", value: "svelte" },
      ],
    },
  },
  "any-multiselect": {
    props: {
      placeholder: "Select frameworks",
      optionLabel: "label",
      optionValue: "value",
      value: ["react", "vue"],
      options: [
        { label: "React", value: "react" },
        { label: "Vue", value: "vue" },
        { label: "Angular", value: "angular" },
        { label: "Svelte", value: "svelte" },
      ],
    },
  },
  "any-tab-view": {
    html: `
<any-tab-view activeIndex="0">
  <any-tab-panel header="Overview">The overview panel.</any-tab-panel>
  <any-tab-panel header="Details">The details panel.</any-tab-panel>
</any-tab-view>
`,
    props: { activeIndex: 0 },
  },
  "any-virtual-scroller": {
    html: `
<any-virtual-scroller>
  <div slot="item">#=item.label#</div>
</any-virtual-scroller>
`,
    props: {
      scrollerHeight: "180px",
      itemSize: "32px",
      items: Array.from({ length: 200 }, (_, index) => ({
        label: `Item ${index + 1}`,
        value: index + 1,
      })),
    },
  },
  "any-badge": {
    props: { value: "3", severity: "success" },
  },
  "any-ripple-effect": {
    html: `
<button class="pt-ripple-host" type="button">
  Click me
  <any-ripple-effect></any-ripple-effect>
</button>
`,
    selector: "any-ripple-effect",
  },
};
