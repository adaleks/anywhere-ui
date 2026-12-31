import { describe, it, expect, render } from "@stencil/vitest";
import "../tree-table";
import "../../checkbox/checkbox";
import "../../input-text/input-text";

const columns = [
  { field: "name", header: "Name", sortable: true, filter: true },
  { field: "size", header: "Size", sortable: true },
  { field: "type", header: "Type" },
];

const files = () => [
  {
    key: "src",
    data: { name: "src", size: 300, type: "Folder" },
    children: [
      { key: "app", data: { name: "app.ts", size: 120, type: "File" } },
      { key: "util", data: { name: "util.ts", size: 40, type: "File" } },
    ],
  },
  {
    key: "docs",
    data: { name: "docs", size: 80, type: "Folder" },
    children: [{ key: "guide", data: { name: "guide.md", size: 80, type: "File" } }],
  },
  { key: "readme", data: { name: "README.md", size: 10, type: "File" } },
];

const names = (root: HTMLElement) =>
  Array.from(root.shadowRoot.querySelectorAll(".any-tree-table-row")).map(
    (row) => row.querySelector(".any-tree-table-cell .any-tree-table-cell-content:last-child")?.textContent
  );

const row = (root: HTMLElement, key: string) =>
  root.shadowRoot.querySelector<HTMLTableRowElement>(`.any-tree-table-row[data-key="${key}"]`);

describe("any-tree-table", () => {
  it("renders the top-level rows and expands a parent", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree-table></any-tree-table>");
    const toggles: boolean[] = [];
    root.addEventListener("aOnNodeToggle", (event: CustomEvent) => toggles.push(event.detail.expanded));
    await setProps({ value: files(), columns });
    await waitForChanges();

    const table = root.shadowRoot.querySelector("table");
    expect(table.getAttribute("role")).toBe("treegrid");
    expect(names(root)).toEqual(["src", "docs", "README.md"]);
    expect(row(root, "src").getAttribute("aria-expanded")).toBe("false");
    expect(row(root, "readme").hasAttribute("aria-expanded")).toBe(false);

    row(root, "src").querySelector<HTMLButtonElement>(".any-tree-table-toggler").click();
    await waitForChanges();
    expect(names(root)).toEqual(["src", "app.ts", "util.ts", "docs", "README.md"]);
    expect(row(root, "app").getAttribute("aria-level")).toBe("2");
    expect(row(root, "app").getAttribute("aria-posinset")).toBe("1");
    expect(row(root, "app").getAttribute("aria-setsize")).toBe("2");
    expect(toggles).toEqual([true]);
    expect(root.expandedKeys).toEqual(["src"]);
  });

  it("sorts the siblings at every level", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree-table></any-tree-table>");
    await setProps({ value: files(), columns, expandedKeys: ["src", "docs"] });
    await waitForChanges();

    const sorts: any[] = [];
    root.addEventListener("sortChange", (event: CustomEvent) => sorts.push(event.detail));
    const sizeHeader = root.shadowRoot.querySelectorAll<HTMLButtonElement>(".any-tree-table-sort")[1];
    sizeHeader.click();
    await waitForChanges();
    expect(names(root)).toEqual(["README.md", "docs", "guide.md", "src", "util.ts", "app.ts"]);
    sizeHeader.click();
    await waitForChanges();
    expect(names(root)).toEqual(["src", "app.ts", "util.ts", "docs", "guide.md", "README.md"]);
    expect(sorts).toEqual([
      { field: "size", order: 1 },
      { field: "size", order: -1 },
    ]);
    expect(sizeHeader.closest("th").getAttribute("aria-sort")).toBe("descending");
  });

  it("filters while keeping and expanding the ancestors of a match", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree-table></any-tree-table>");
    await setProps({ value: files(), columns });
    await waitForChanges();

    await setProps({ filters: { name: { value: "util", matchMode: "contains" } } });
    await waitForChanges();
    expect(names(root)).toEqual(["src", "util.ts"]);
    expect(root.expandedKeys).toEqual(["src"]);

    // lenient keeps every child of a matching row, strict filters them too
    await setProps({ filters: { name: { value: "docs", matchMode: "contains" } } });
    await waitForChanges();
    await row(root, "docs").querySelector<HTMLButtonElement>(".any-tree-table-toggler").click();
    await waitForChanges();
    expect(names(root)).toEqual(["docs", "guide.md"]);
    await setProps({ filterMode: "strict" });
    await waitForChanges();
    expect(names(root)).toEqual(["docs"]);

    await setProps({ filters: {}, globalFilter: "nothing matches" });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-tree-table-empty").textContent).toBe("No matching records found.");
  });

  it("checks a parent with its children and shows the partial state", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree-table></any-tree-table>");
    const changes: any[] = [];
    root.addEventListener("selectedKeysChange", (event: CustomEvent) => changes.push(event.detail.keys));
    await setProps({ value: files(), columns, selectionMode: "checkbox", expandedKeys: ["src"] });
    await waitForChanges();

    row(root, "app").click();
    await waitForChanges();
    expect(root.selectedKeys).toEqual(["app"]);
    const srcBox = row(root, "src").querySelector<HTMLAnyCheckboxElement>("any-checkbox");
    expect(srcBox.indeterminate).toBe(true);
    expect(srcBox.checked).toBe(false);

    row(root, "util").click();
    await waitForChanges();
    expect([...root.selectedKeys].sort()).toEqual(["app", "src", "util"]);
    expect(srcBox.checked).toBe(true);
    expect(srcBox.indeterminate).toBe(false);

    // the checkbox itself unchecks the parent with its children
    srcBox.shadowRoot.querySelector("input").click();
    await waitForChanges();
    expect(root.selectedKeys).toEqual([]);
    expect(changes.length).toBe(3);
  });

  it("selects one row or several rows", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree-table></any-tree-table>");
    await setProps({ value: files(), columns, selectionMode: "single" });
    await waitForChanges();
    row(root, "docs").click();
    await waitForChanges();
    row(root, "readme").click();
    await waitForChanges();
    expect(root.selectedKeys).toEqual(["readme"]);
    expect(row(root, "readme").getAttribute("aria-selected")).toBe("true");
    expect(row(root, "readme").getAttribute("part")).toContain("rowSelected");

    await setProps({ selectionMode: "multiple", selectedKeys: [] });
    await waitForChanges();
    row(root, "docs").click();
    await waitForChanges();
    row(root, "readme").click();
    await waitForChanges();
    expect(root.selectedKeys).toEqual(["docs", "readme"]);
    expect(root.shadowRoot.querySelector("table").getAttribute("aria-multiselectable")).toBe("true");
  });

  it("shows a spinner on a lazy row until its children arrive", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree-table></any-tree-table>");
    const lazy = [{ key: "remote", data: { name: "remote", size: 0, type: "Folder" }, leaf: false }];
    root.addEventListener("aOnNodeToggle", async (event: CustomEvent) => {
      if (!event.detail.expanded) return;
      root.value = [
        { ...lazy[0], children: [{ key: "remote-a", data: { name: "a.txt", size: 1, type: "File" } }] },
      ];
    });
    await setProps({ value: lazy, columns });
    await waitForChanges();
    expect(row(root, "remote").querySelector(".any-tree-table-toggler")).not.toBeNull();

    await setProps({ expandedKeys: ["remote"] });
    await waitForChanges();
    expect(row(root, "remote").getAttribute("aria-busy")).toBe("true");
    expect(row(root, "remote").querySelector(".any-tree-table-spinner")).not.toBeNull();

    await setProps({ expandedKeys: [] });
    await waitForChanges();
    row(root, "remote").querySelector<HTMLButtonElement>(".any-tree-table-toggler").click();
    await waitForChanges();
    expect(names(root)).toEqual(["remote", "a.txt"]);
    expect(row(root, "remote").hasAttribute("aria-busy")).toBe(false);
  });

  it("blocks every action while disabled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree-table></any-tree-table>");
    const events: string[] = [];
    for (const name of ["aOnNodeToggle", "selectedKeysChange", "sortChange", "filterChange"]) {
      root.addEventListener(name, () => events.push(name));
    }
    await setProps({ value: files(), columns, selectionMode: "checkbox", disabled: true });
    await waitForChanges();

    row(root, "src").querySelector<HTMLButtonElement>(".any-tree-table-toggler").click();
    row(root, "readme").click();
    root.shadowRoot.querySelector<HTMLButtonElement>(".any-tree-table-sort").click();
    row(root, "src").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await root.expandAll();
    await waitForChanges();

    expect(events).toEqual([]);
    expect(root.expandedKeys).toEqual([]);
    expect(root.selectedKeys).toEqual([]);
    expect(row(root, "src").hasAttribute("tabindex")).toBe(false);
    expect(root.shadowRoot.querySelector("table").getAttribute("aria-disabled")).toBe("true");
  });

  it("expands and collapses everything, and shows the empty and loading states", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree-table></any-tree-table>");
    await setProps({ value: files(), columns });
    await waitForChanges();
    await root.expandAll();
    await waitForChanges();
    expect(names(root).length).toBe(6);
    await root.collapseAll();
    await waitForChanges();
    expect(names(root).length).toBe(3);

    await setProps({ value: [], loading: true });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-tree-table-loading").getAttribute("role")).toBe("status");
    expect(root.shadowRoot.querySelector("table").getAttribute("aria-busy")).toBe("true");
    await setProps({ loading: false });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-tree-table-empty").textContent).toBe("No records found.");
  });
});
