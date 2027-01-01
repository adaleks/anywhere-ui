/**
 * Live Pass Through demos for the component docs.
 *
 * Each descriptor renders inside `<app-pt-demo>`: `html` is the initial
 * markup, `props` are assigned to the target element after insertion and
 * `selector` picks a nested target when the demo needs a wrapper.
 */
export const PT_DEMOS = {
  "any-dialog": {
    html: `<any-dialog header="Settings" visible><p>Dialog content</p></any-dialog>`,
    props: { visible: true },
  },
  "any-drawer": {
    html: `<any-drawer header="Filters" position="right" visible><p>Drawer content</p></any-drawer>`,
    props: { visible: true },
  },
  "any-toast": {
    html: `<any-toast position="bottom-right"></any-toast>`,
    props: { position: "bottom-right" },
  },

  "any-button": {
    props: { label: "Save changes", icon: "fa-solid:check" },
  },
  "any-input-text": {
    props: { label: "Project name", value: "AnywhereUI" },
  },
  "any-password": {
    props: { value: "Abc123", toggleMask: true, feedback: true },
  },
  "any-rating": {
    props: { value: 3, helperText: "Helper or error message" },
  },
  "any-input-otp": {
    props: { length: 6, integerOnly: true, value: "2468", helperText: "Helper or error message" },
  },
  "any-input-mask": {
    props: { mask: "(999) 999-9999", value: "5551234567", helperText: "Helper or error message" },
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
    html: `<any-dropdown visible></any-dropdown>`,
  },
  "any-listbox": {
    props: {
      filter: true,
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
    html: `<any-multiselect visible></any-multiselect>`,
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
  "any-message": {
    html: `<any-message severity="warning" text="Your trial ends in 3 days." closable></any-message>`,
    props: {},
  },
  "any-tag": {
    html: `<any-tag value="Paid" severity="success" icon="fa-solid:check" rounded></any-tag>`,
    props: {},
  },
  "any-chip": {
    html: `<any-chip label="Ada Lovelace" icon="fa-solid:user" removable></any-chip>`,
    props: {},
  },
  "any-badge": {
    props: { value: "3", severity: "success" },
  },
  "any-tooltip": {
    html: `
<any-tooltip content="Helpful text">
  <button type="button" class="pt-demo-button">Hover me</button>
</any-tooltip>
`,
    selector: "any-tooltip",
    props: { content: "Helpful text", position: "top" },
  },
  "any-popover": {
    html: `
<any-popover>
  <button type="button" class="pt-demo-button" slot="trigger">Open popover</button>
  <p>Popover content</p>
</any-popover>
`,
    selector: "any-popover",
    props: { position: "bottom" },
  },
  "any-menu": {
    html: `<any-menu></any-menu>`,
    props: {
      items: [
        { label: "New file" },
        { label: "Open recent", items: [{ label: "Project A" }] },
        { separator: true },
        { label: "Settings" },
      ],
    },
  },
  "any-menubar": {
    html: `<any-menubar></any-menubar>`,
    props: {
      items: [
        { label: "File", items: [{ label: "New" }, { label: "Open" }] },
        { label: "Edit", items: [{ label: "Undo" }] },
        { label: "Help" },
      ],
    },
  },
  "any-breadcrumb": {
    html: `<any-breadcrumb></any-breadcrumb>`,
    props: {
      items: [
        { label: "Home", url: "/" },
        { label: "Components" },
        { label: "Breadcrumb" },
      ],
    },
  },
  "any-contextmenu": {
    html: `
<any-contextmenu>
  <div class="pt-demo-context" tabindex="0">Right click or Shift+F10</div>
</any-contextmenu>
`,
    selector: "any-contextmenu",
    props: {
      items: [{ label: "Copy" }, { label: "Paste" }, { label: "Delete" }],
    },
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
  "any-skeleton": {
    html: `<any-skeleton width="18rem" height="1rem"></any-skeleton>`,
  },
  "any-progress-bar": {
    html: `<any-progress-bar value="65" label="Uploading"></any-progress-bar>`,
  },
  "any-progress-spinner": {
    html: `<any-progress-spinner aria-label="Loading the orders" stroke-width="5" style="--progressSpinnerSize: 3rem"></any-progress-spinner>`,
  },
  "any-avatar": {
    html: `<any-avatar image="assets/images/avatar/person-1.svg" image-alt="Mila Novak" size="xlarge" shape="circle"><any-badge slot="badge" value="4" severity="danger"></any-badge></any-avatar>`,
  },
  "any-avatar-group": {
    html: `<any-avatar-group max="3" aria-label="Project members">
  <any-avatar image="assets/images/avatar/person-1.svg" image-alt="Mila Novak" size="large" shape="circle"></any-avatar>
  <any-avatar image="assets/images/avatar/person-2.svg" image-alt="Jonas Berg" size="large" shape="circle"></any-avatar>
  <any-avatar label="SI" aria-label="Sara Ilić" size="large" shape="circle"></any-avatar>
  <any-avatar image="assets/images/avatar/person-4.svg" image-alt="Theo Lang" size="large" shape="circle"></any-avatar>
  <any-avatar image="assets/images/avatar/person-5.svg" image-alt="Nina Park" size="large" shape="circle"></any-avatar>
</any-avatar-group>`,
  },
  "any-confirm-dialog": {
    html: `<any-confirm-dialog header="Delete workspace" message="This permanently deletes the workspace." acceptLabel="Delete" rejectLabel="Keep" visible></any-confirm-dialog>`,
    props: { visible: true },
  },
  "any-panel": {
    html: `<any-panel header="Monthly report" toggleable style="max-width: 22rem"><any-button slot="icons" label="Export" style-class="any-button-text"></any-button><p>Orders grew by 12% compared with last month.</p><span slot="footer">Updated today</span></any-panel>`,
  },
  "any-toolbar": {
    html: `<any-toolbar aria-label="Files" style="max-width: 32rem"><any-button slot="start" label="New"></any-button><any-button slot="start" label="Open" style-class="any-button-outlined"></any-button><span slot="center">Report</span><any-button slot="end" label="Share"></any-button></any-toolbar>`,
  },
  "any-splitter": {
    html: `<any-splitter style="max-width: 32rem; height: 10rem; --splitterPanelPadding: 1rem"><any-splitter-panel size="35" min-size="20">Folders</any-splitter-panel><any-splitter-panel min-size="30">Messages</any-splitter-panel></any-splitter>`,
  },
  "any-fieldset": {
    html: `<any-fieldset legend="Shipping address" toggleable style="max-width: 22rem"><any-input-text label="City" placeholder="Belgrade"></any-input-text></any-fieldset>`,
  },
  "any-card": {
    html: `<any-card header="Bamboo Watch" subtitle="Accessories" style="max-width: 18rem"><img slot="header" src="assets/images/product/bamboo-watch.jpg" alt="Bamboo watch" /><p>A light watch with a bamboo case.</p><any-button slot="footer" label="Add to cart"></any-button></any-card>`,
  },
  "any-divider": {
    html: `<any-divider align="center" type="dashed"><span>Or continue with</span></any-divider>`,
  },
  "any-accordion": {
    html: `<any-accordion><any-accordion-panel header="One">First panel</any-accordion-panel><any-accordion-panel header="Two">Second panel</any-accordion-panel></any-accordion>`,
  },
  "any-tree": {
    html: `<any-tree></any-tree>`,
    props: {
      nodes: [
        { key: "src", label: "src", children: [{ key: "app", label: "app" }] },
        { key: "readme", label: "README.md" },
      ],
      selectionMode: "single",
    },
  },
  "any-tree-table": {
    html: `<any-tree-table></any-tree-table>`,
    props: {
      columns: [
        { field: "name", header: "Name", sortable: true, filter: true },
        { field: "size", header: "Size (KB)", align: "right" },
      ],
      value: [
        {
          key: "src",
          data: { name: "src", size: 16 },
          children: [
            { key: "main", data: { name: "main.ts", size: 2 } },
            { key: "router", data: { name: "router.ts", size: 5 } },
          ],
        },
        { key: "readme", data: { name: "README.md", size: 4 } },
      ],
      expandedKeys: ["src"],
      selectionMode: "checkbox",
      selectedKeys: ["main"],
    },
  },
  "any-autocomplete": {
    html: `<any-autocomplete placeholder="Search a framework"></any-autocomplete>`,
    props: {
      options: [
        { label: "React", value: "react" },
        { label: "Vue", value: "vue" },
        { label: "Angular", value: "angular" },
      ],
    },
  },
  "any-select-button": {
    html: `<any-select-button aria-label="Period" helper-text="Pick a period"></any-select-button>`,
    props: {
      options: [
        { label: "Day", value: "day" },
        { label: "Week", value: "week" },
        { label: "Month", value: "month" },
      ],
      value: "week",
    },
  },
  "any-slider": {
    html: `<any-slider range step="10" show-ticks tooltip="always" aria-label="Price" helper-text="Drag either handle"></any-slider>`,
    props: { value: [20, 70] },
  },
  "any-toggle-button": {
    html: `<any-toggle-button checked checked-label="Subscribed" unchecked-label="Subscribe" checked-icon="fa-solid:check" unchecked-icon="fa-solid:plus" helper-text="You can unsubscribe at any time"></any-toggle-button>`,
    props: {},
  },
  "any-date-picker": {
    html: `<any-date-picker></any-date-picker>`,
    props: { value: new Date(2024, 5, 10), visible: true },
  },
  "any-data-table": {
    html: `<any-data-table></any-data-table>`,
    props: {
      columns: [
        { field: "name", header: "Name", sortable: true },
        { field: "role", header: "Role" },
      ],
      value: [
        { name: "Ada", role: "Engineer" },
        { name: "Grace", role: "Admiral" },
      ],
    },
  },
  "any-paginator": {
    html: `<any-paginator></any-paginator>`,
    props: {
      totalRecords: 42,
      rows: 10,
      page: 2,
      showCurrentPageReport: true,
    },
  },
};

