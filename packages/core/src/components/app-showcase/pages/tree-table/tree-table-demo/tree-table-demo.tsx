import { Component, Host, Prop, State, h } from "@stencil/core";

type Key = string | number;

const file = (key: string, name: string, size: number, type: string) => ({ key, data: { name, size, type } });

/** A small project: folders with their size in KB, so the sizes sort as numbers. */
const FILES = () => [
  {
    key: "app",
    data: { name: "app", size: 17, type: "Folder" },
    children: [
      {
        key: "src",
        data: { name: "src", size: 16, type: "Folder" },
        children: [
          file("main", "main.ts", 2, "TypeScript"),
          file("router", "router.ts", 5, "TypeScript"),
          file("styles", "styles.css", 9, "CSS"),
        ],
      },
      file("package", "package.json", 1, "JSON"),
    ],
  },
  {
    key: "docs",
    data: { name: "docs", size: 34, type: "Folder" },
    children: [file("guide", "guide.md", 13, "Markdown"), file("api", "api.md", 21, "Markdown")],
  },
  {
    key: "assets",
    data: { name: "assets", size: 640, type: "Folder" },
    children: [file("logo", "logo.svg", 12, "SVG"), file("hero", "hero.webp", 628, "Image")],
  },
  file("readme", "README.md", 4, "Markdown"),
];

const COLUMNS: any[] = [
  { field: "name", header: "Name", expander: true },
  { field: "size", header: "Size (KB)", align: "right" },
  { field: "type", header: "Type" },
];

const SORTABLE_COLUMNS: any[] = [
  { field: "name", header: "Name", expander: true, sortable: true, filter: true, filterPlaceholder: "Search names" },
  { field: "size", header: "Size (KB)", align: "right", sortable: true, filter: true, filterType: "numeric", filterMatchMode: "gte", filterPlaceholder: "At least" },
  { field: "type", header: "Type", sortable: true },
];

/** The JavaScript of the code tabs: the same files as the demo. */
const FILES_JS = `const file = (key, name, size, type) => ({ key, data: { name, size, type } });
const files = [
  { key: "app", data: { name: "app", size: 17, type: "Folder" }, children: [
    { key: "src", data: { name: "src", size: 16, type: "Folder" }, children: [
      file("main", "main.ts", 2, "TypeScript"),
      file("router", "router.ts", 5, "TypeScript"),
      file("styles", "styles.css", 9, "CSS"),
    ] },
    file("package", "package.json", 1, "JSON"),
  ] },
  { key: "docs", data: { name: "docs", size: 34, type: "Folder" }, children: [
    file("guide", "guide.md", 13, "Markdown"),
    file("api", "api.md", 21, "Markdown"),
  ] },
  { key: "assets", data: { name: "assets", size: 640, type: "Folder" }, children: [
    file("logo", "logo.svg", 12, "SVG"),
    file("hero", "hero.webp", 628, "Image"),
  ] },
  file("readme", "README.md", 4, "Markdown"),
];`;

const COLUMNS_JS = `const columns = [
  { field: "name", header: "Name", expander: true },
  { field: "size", header: "Size (KB)", align: "right" },
  { field: "type", header: "Type" },
];`;

const nameOf = (key: Key, nodes: any[] = FILES()): string | undefined => {
  for (const node of nodes) {
    if (node.key === key) return node.data.name;
    const found = node.children && nameOf(key, node.children);
    if (found) return found;
  }
  return undefined;
};

const names = (keys: Key[]) => keys.map((key) => nameOf(key)).filter(Boolean).join(", ") || "nothing";

/** Folders whose children load when they first open (`leaf: false`). */
const REMOTE = () => [
  { key: "photos", data: { name: "Photos", size: null, type: "Folder" }, leaf: false },
  { key: "music", data: { name: "Music", size: null, type: "Folder" }, leaf: false },
  { key: "notes", data: { name: "notes.txt", size: 3, type: "Text" } },
];

const REMOTE_CHILDREN: Record<string, any[]> = {
  photos: [file("beach", "beach.jpg", 2400, "Image"), file("city", "city.jpg", 1800, "Image")],
  music: [file("song", "song.mp3", 5200, "Audio")],
};

@Component({
  tag: "tree-table-demo",
  shadow: false,
  scoped: true,
})
export class TreeTableDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  @State() expandedKeys: Key[] = ["app"];
  @State() sortLabel = "not sorted";
  @State() filterLabel = "no filter";
  @State() filterMode: "lenient" | "strict" = "lenient";
  @State() selectionMode: "single" | "multiple" = "single";
  @State() selectedKeys: Key[] = ["router"];
  @State() checkedKeys: Key[] = ["main", "router"];
  @State() remote = REMOTE();
  @State() remoteState = "Open a folder to load its files.";
  @State() demoState: "disabled" | "empty" | "loading" = "disabled";
  @State() sizeState = "Click a size to see it in bytes.";

  private timers: number[] = [];

  disconnectedCallback() {
    this.timers.forEach((timer) => clearTimeout(timer));
  }

  private get code(): any {
    switch (this.textId) {
      case "sort-filter":
        return {
          basic: `<any-tree-table filter-mode="strict" sort-field="size"></any-tree-table>`,
          html: `<div class="full-card tree-table-demo">
  <any-tree-table id="files" filter-mode="lenient" sort-field="size" sort-order="-1"></any-tree-table>
  <p id="files-state" class="tree-table-demo-state">Sorted by size, largest first</p>
</div>`,
          javascript: `${FILES_JS}

const table = document.getElementById("files");
const state = document.getElementById("files-state");
table.value = files;
table.columns = [
  { field: "name", header: "Name", expander: true, sortable: true, filter: true, filterPlaceholder: "Search names" },
  { field: "size", header: "Size (KB)", align: "right", sortable: true, filter: true,
    filterType: "numeric", filterMatchMode: "gte", filterPlaceholder: "At least" },
  { field: "type", header: "Type", sortable: true },
];

table.addEventListener("sortChange", (event) => {
  state.textContent = \`Sorted by \${event.detail.field}, \${event.detail.order === 1 ? "ascending" : "descending"}\`;
});
table.addEventListener("filterChange", (event) => {
  state.textContent = \`\${event.detail.filteredCount} matching rows\`;
});`,
        };
      case "selection":
        return {
          basic: `<any-tree-table selection-mode="single"></any-tree-table>`,
          html: `<div class="full-card tree-table-demo">
  <any-tree-table id="files" selection-mode="multiple"></any-tree-table>
  <p class="tree-table-demo-state">Selected: <strong id="files-state">router.ts</strong></p>
</div>`,
          javascript: `${FILES_JS}
${COLUMNS_JS}

const table = document.getElementById("files");
const state = document.getElementById("files-state");
table.value = files;
table.columns = columns;
table.selectionMode = "multiple"; // or "single"
table.selectedKeys = ["router"];
table.expandedKeys = ["app", "src"];

table.addEventListener("selectedKeysChange", (event) => {
  state.textContent = event.detail.keys.join(", ") || "nothing";
});`,
        };
      case "checkbox":
        return {
          basic: `<any-tree-table selection-mode="checkbox"></any-tree-table>`,
          html: `<div class="full-card tree-table-demo">
  <any-tree-table id="files" selection-mode="checkbox"></any-tree-table>
  <p class="tree-table-demo-state">Checked: <strong id="files-state">main.ts, router.ts</strong></p>
</div>`,
          javascript: `${FILES_JS}
${COLUMNS_JS}

const table = document.getElementById("files");
const state = document.getElementById("files-state");
table.value = files;
table.columns = columns;
table.selectionMode = "checkbox";
table.selectedKeys = ["main", "router"]; // src shows the partial state
table.expandedKeys = ["app", "src"];

table.addEventListener("selectedKeysChange", (event) => {
  state.textContent = event.detail.keys.join(", ") || "nothing";
});`,
        };
      case "lazy":
        return {
          basic: `<any-tree-table loading></any-tree-table>`,
          html: `<div class="full-card tree-table-demo">
  <any-tree-table id="drive"></any-tree-table>
  <p id="drive-state" class="tree-table-demo-state">Open a folder to load its files.</p>
</div>`,
          javascript: `const table = document.getElementById("drive");
const state = document.getElementById("drive-state");
table.columns = [
  { field: "name", header: "Name", expander: true },
  { field: "size", header: "Size (KB)", align: "right" },
  { field: "type", header: "Type" },
];
// leaf: false shows a toggle before the children exist
table.value = [
  { key: "photos", data: { name: "Photos", size: null, type: "Folder" }, leaf: false },
  { key: "music", data: { name: "Music", size: null, type: "Folder" }, leaf: false },
  { key: "notes", data: { name: "notes.txt", size: 3, type: "Text" } },
];

const fetchChildren = (key) => new Promise((resolve) => setTimeout(() => resolve({
  photos: [
    { key: "beach", data: { name: "beach.jpg", size: 2400, type: "Image" } },
    { key: "city", data: { name: "city.jpg", size: 1800, type: "Image" } },
  ],
  music: [{ key: "song", data: { name: "song.mp3", size: 5200, type: "Audio" } }],
}[key]), 800));

table.addEventListener("aOnNodeToggle", async (event) => {
  const { node, expanded } = event.detail;
  if (!expanded || node.children) return;
  state.textContent = \`Loading \${node.data.name}…\`; // the toggle shows a spinner meanwhile
  const children = await fetchChildren(node.key);
  table.value = table.value.map((item) => (item.key === node.key ? { ...item, children } : item));
  state.textContent = \`Loaded \${children.length} files into \${node.data.name}\`;
});`,
        };
      case "templates":
        return {
          basic: `<any-tree-table></any-tree-table>`,
          html: `<div class="full-card tree-table-demo">
  <any-tree-table id="files"></any-tree-table>
  <p id="files-state" class="tree-table-demo-state">Click a size to see it in bytes.</p>
</div>`,
          javascript: `${FILES_JS}

const table = document.getElementById("files");
const state = document.getElementById("files-state");
table.value = files;
table.expandedKeys = ["app", "src"];
table.columns = [
  { field: "name", header: "Name", expander: true,
    body: (data) => (data.type === "Folder" ? \`\${data.name}/\` : data.name) },
  { field: "type", header: "Type", body: (data) => {
    const tag = document.createElement("any-tag");
    tag.value = data.type;
    tag.severity = data.type === "Folder" ? "info" : "secondary";
    return tag;
  } },
  { field: "size", header: "Size", align: "right", body: (data, column, node) => {
    const button = document.createElement("any-button");
    button.label = data.size >= 1000 ? \`\${(data.size / 1000).toFixed(1)} MB\` : \`\${data.size} KB\`;
    button.styleClass = "any-button-text any-button-sm";
    button.addEventListener("aOnClick", () => {
      state.textContent = \`\${data.name}: \${(data.size * 1024).toLocaleString()} bytes (key \${node.key})\`;
    });
    return button;
  } },
];`,
        };
      case "states":
        return {
          basic: `<any-tree-table disabled></any-tree-table>`,
          html: `<div class="full-card tree-table-demo">
  <any-tree-table id="disabled-files" disabled></any-tree-table>
  <any-tree-table id="empty-files" empty-message="This folder is empty."></any-tree-table>
  <any-tree-table id="loading-files" loading></any-tree-table>
</div>`,
          javascript: `${FILES_JS}
${COLUMNS_JS}

const disabled = document.getElementById("disabled-files");
disabled.value = files;
disabled.columns = columns;
// nothing expands, sorts, filters or gets selected, and the rows take no focus
disabled.disabled = true;

const empty = document.getElementById("empty-files");
empty.columns = columns;
empty.value = [];

const loading = document.getElementById("loading-files");
loading.columns = columns;
loading.value = files;
loading.loading = true; // the mask covers the rows and the table is aria-busy
setTimeout(() => (loading.loading = false), 1500);`,
        };
      default:
        return {
          basic: `<any-tree-table></any-tree-table>`,
          html: `<div class="full-card tree-table-demo">
  <any-tree-table id="files"></any-tree-table>
  <p class="tree-table-demo-state">Open folders: <strong id="files-state">app</strong></p>
</div>`,
          javascript: `${FILES_JS}
${COLUMNS_JS}

const table = document.getElementById("files");
const state = document.getElementById("files-state");
table.value = files;
table.columns = columns;
table.expandedKeys = ["app"];

table.addEventListener("aOnNodeToggle", (event) => {
  // expandedKeys already holds the change
  state.textContent = table.expandedKeys.join(", ") || "none";
  console.log(event.detail.node.data.name, event.detail.expanded ? "expanded" : "collapsed");
});`,
        };
    }
  }

  private toggleExpanded(event: CustomEvent<{ node: any; expanded: boolean }>) {
    const key = event.detail.node.key;
    this.expandedKeys = event.detail.expanded
      ? [...this.expandedKeys.filter((item) => item !== key), key]
      : this.expandedKeys.filter((item) => item !== key);
  }

  private loadChildren(event: CustomEvent<{ node: any; expanded: boolean }>) {
    const { node, expanded } = event.detail;
    if (!expanded || node.children) return;
    this.remoteState = `Loading ${node.data.name}…`;
    this.timers.push(
      window.setTimeout(() => {
        const children = REMOTE_CHILDREN[node.key] ?? [];
        this.remote = this.remote.map((item) => (item.key === node.key ? { ...item, children } : item));
        this.remoteState = `Loaded ${children.length} ${children.length === 1 ? "file" : "files"} into ${node.data.name}`;
      }, 800)
    );
  }

  private templateColumns(): any[] {
    return [
      {
        field: "name",
        header: "Name",
        expander: true,
        body: (data: any) => (data.type === "Folder" ? `${data.name}/` : data.name),
      },
      {
        field: "type",
        header: "Type",
        body: (data: any) => <any-tag value={data.type} severity={data.type === "Folder" ? "info" : "secondary"}></any-tag>,
      },
      {
        field: "size",
        header: "Size",
        align: "right",
        body: (data: any, _column: any, node: any) => (
          <any-button
            label={data.size >= 1000 ? `${(data.size / 1000).toFixed(1)} MB` : `${data.size} KB`}
            styleClass="any-button-text any-button-sm"
            onAOnClick={() => (this.sizeState = `${data.name}: ${(data.size * 1024).toLocaleString()} bytes (key ${node.key})`)}
          ></any-button>
        ),
      },
    ];
  }

  private renderDemo() {
    switch (this.textId) {
      case "sort-filter":
        return (
          <div class="full-card tree-table-demo">
            <any-select-button
              class="tree-table-demo-switch"
              options={[
                { label: "Lenient", value: "lenient" },
                { label: "Strict", value: "strict" },
              ]}
              value={this.filterMode}
              onValueChange={(event: CustomEvent) => event.detail && (this.filterMode = event.detail)}
            ></any-select-button>
            <any-tree-table
              value={FILES()}
              columns={SORTABLE_COLUMNS}
              filterMode={this.filterMode}
              sortField="size"
              sortOrder={-1}
              onSortChange={(event) =>
                (this.sortLabel = `${event.detail.field}, ${event.detail.order === 1 ? "ascending" : "descending"}`)
              }
              onFilterChange={(event) =>
                (this.filterLabel = Object.keys(event.detail.filters).length
                  ? `${event.detail.filteredCount} matching ${event.detail.filteredCount === 1 ? "row" : "rows"}`
                  : "no filter")
              }
            ></any-tree-table>
            <p class="tree-table-demo-state">
              Sorted by: <strong>{this.sortLabel === "not sorted" ? "size, descending" : this.sortLabel}</strong> ·
              Filter: <strong>{this.filterLabel}</strong> · Mode: <strong>{this.filterMode}</strong>
            </p>
          </div>
        );
      case "selection":
        return (
          <div class="full-card tree-table-demo">
            <any-select-button
              class="tree-table-demo-switch"
              options={[
                { label: "Single", value: "single" },
                { label: "Multiple", value: "multiple" },
              ]}
              value={this.selectionMode}
              onValueChange={(event: CustomEvent) => {
                if (!event.detail) return;
                this.selectionMode = event.detail;
                this.selectedKeys = this.selectedKeys.slice(0, 1);
              }}
            ></any-select-button>
            <any-tree-table
              value={FILES()}
              columns={COLUMNS}
              selectionMode={this.selectionMode}
              selectedKeys={this.selectedKeys}
              expandedKeys={["app", "src"]}
              onSelectedKeysChange={(event) => (this.selectedKeys = event.detail.keys)}
            ></any-tree-table>
            <p class="tree-table-demo-state">
              Selected: <strong>{names(this.selectedKeys)}</strong>
            </p>
          </div>
        );
      case "checkbox":
        return (
          <div class="full-card tree-table-demo">
            <any-tree-table
              value={FILES()}
              columns={COLUMNS}
              selectionMode="checkbox"
              selectedKeys={this.checkedKeys}
              expandedKeys={["app", "src"]}
              onSelectedKeysChange={(event) => (this.checkedKeys = event.detail.keys)}
            ></any-tree-table>
            <p class="tree-table-demo-state">
              Checked: <strong>{names(this.checkedKeys)}</strong>
            </p>
          </div>
        );
      case "lazy":
        return (
          <div class="full-card tree-table-demo">
            <any-tree-table
              value={this.remote}
              columns={COLUMNS}
              onAOnNodeToggle={(event) => this.loadChildren(event)}
            ></any-tree-table>
            <p class="tree-table-demo-state" role="status">
              {this.remoteState}
            </p>
            <any-button
              label="Reset"
              icon="fa-solid:rotate-left"
              styleClass="any-button-secondary any-button-outlined"
              onAOnClick={() => {
                this.remote = REMOTE();
                this.remoteState = "Open a folder to load its files.";
              }}
            ></any-button>
          </div>
        );
      case "templates":
        return (
          <div class="full-card tree-table-demo">
            <any-tree-table
              value={FILES()}
              columns={this.templateColumns()}
              expandedKeys={["app", "src"]}
            ></any-tree-table>
            <p class="tree-table-demo-state" role="status">
              {this.sizeState}
            </p>
          </div>
        );
      case "states":
        return (
          <div class="full-card tree-table-demo">
            <any-select-button
              class="tree-table-demo-switch"
              options={[
                { label: "Disabled", value: "disabled" },
                { label: "Empty", value: "empty" },
                { label: "Loading", value: "loading" },
              ]}
              value={this.demoState}
              onValueChange={(event: CustomEvent) => event.detail && (this.demoState = event.detail)}
            ></any-select-button>
            <any-tree-table
              value={this.demoState === "empty" ? [] : FILES()}
              columns={COLUMNS}
              expandedKeys={["app"]}
              selectionMode="checkbox"
              selectedKeys={["package"]}
              disabled={this.demoState === "disabled"}
              loading={this.demoState === "loading"}
              emptyMessage="This folder is empty."
            ></any-tree-table>
            <p class="tree-table-demo-state">
              State: <strong>{this.demoState}</strong>
            </p>
          </div>
        );
      default:
        return (
          <div class="full-card tree-table-demo">
            <any-tree-table
              value={FILES()}
              columns={COLUMNS}
              expandedKeys={this.expandedKeys}
              onAOnNodeToggle={(event) => this.toggleExpanded(event)}
            ></any-tree-table>
            <p class="tree-table-demo-state">
              Open folders: <strong>{names(this.expandedKeys) === "nothing" ? "none" : names(this.expandedKeys)}</strong>
            </p>
          </div>
        );
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          {this.renderDemo()}
          <app-code code={this.code} selector="any-tree-table"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "sort-filter":
        return (
          <p>
            A <code>sortable</code> column header sorts the siblings at every level, so children stay under their
            parent. A column with <code>filter</code> gets an input in the filter row (the DataTable filter model);
            the ancestors of every match stay and expand. <code>filterMode="lenient"</code> keeps every child of a
            matching row, <code>strict</code> filters the children too.
          </p>
        );
      case "selection":
        return (
          <p>
            <code>selectionMode="single"</code> selects one row and <code>multiple</code> toggles rows with a click,
            Space or Enter on a leaf. <code>selectedKeys</code> holds the keys and <code>selectedKeysChange</code>{" "}
            reports every change.
          </p>
        );
      case "checkbox":
        return (
          <p>
            With <code>selectionMode="checkbox"</code> checking a row checks its children, a parent is checked once all
            of its children are, and a parent shows the partial state while only some of them are.
          </p>
        );
      case "lazy":
        return (
          <p>
            A node with <code>leaf: false</code> and no <code>children</code> shows a toggle; expanding it emits{" "}
            <code>aOnNodeToggle</code>, the toggle shows a spinner and the row is <code>aria-busy</code> until the app
            sets its <code>children</code> in a new <code>value</code>.
          </p>
        );
      case "templates":
        return (
          <p>
            A column's <code>body</code> returns the cell content from the row's <code>data</code>, the column and the
            node: text, a DOM node such as an <code>any-tag</code>, or a virtual node in JSX. A button in a cell keeps
            its click: it does not select the row.
          </p>
        );
      case "states":
        return (
          <p>
            A <code>disabled</code> table takes no click, key or focus: nothing expands, sorts, filters or gets
            selected. Without rows it shows <code>emptyMessage</code>, and <code>loading</code> covers the rows with a
            mask and marks the table <code>aria-busy</code>.
          </p>
        );
      default:
        return (
          <p>
            TreeTable shows hierarchical rows in columns. Every node has a <code>key</code>, its row values in{" "}
            <code>data</code> and optional <code>children</code>; the <code>expander</code> column (the first one by
            default) holds the indentation and the toggle. It is a treegrid: Tab reaches one row, the arrow keys move
            between rows, Right and Left expand and collapse, Home and End jump to the first and last row.
          </p>
        );
    }
  }
}
