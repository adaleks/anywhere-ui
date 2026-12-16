import { describe, it, expect, render } from "@stencil/vitest";
import "../data-table";
import "../../paginator/paginator";
import "../../input-text/input-text";
import "../../checkbox/checkbox";
import "../../button/button";
import "../../input-number/input-number";
import "../../skeleton/skeleton";

const columns = [
  { field: "name", header: "Name", sortable: true, filter: true },
  { field: "role", header: "Role" },
];
const value = [
  { name: "Ada", role: "Engineer" },
  { name: "Grace", role: "Admiral" },
  { name: "Linus", role: "Engineer" },
];

describe("any-data-table", () => {
  it("mounts DOM nodes returned by a body template", async () => {
    const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
    await setProps({
      columns: [
        { field: "name", header: "Name" },
        {
          field: "role",
          header: "Role",
          body: (row: any) => {
            const tag = document.createElement("mark");
            tag.className = "role-node";
            tag.textContent = row.role;
            return tag;
          },
        },
      ],
      value,
    });
    await waitForChanges();
    const nodes = root.shadowRoot.querySelectorAll(".any-data-table-cell .role-node");
    expect(Array.from(nodes).map((node) => node.textContent)).toEqual(["Engineer", "Admiral", "Engineer"]);
    // Re-rendering replaces the node instead of stacking copies.
    await setProps({ value: [...value] });
    await waitForChanges();
    expect(root.shadowRoot.querySelectorAll(".any-data-table-cell .role-node")).toHaveLength(3);
  });

  it("renders rows, sorts and filters", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({ columns, value });
    await waitForChanges();

    expect(root.shadowRoot.querySelectorAll(".any-data-table-row").length).toBe(3);

    root.shadowRoot
      .querySelector<HTMLButtonElement>(".any-data-table-sort")
      .click();
    await waitForChanges();
    expect(
      root.shadowRoot.querySelector(".any-data-table-row .any-data-table-cell")
        .textContent
    ).toBe("Ada");

    const filter = root.shadowRoot.querySelector("any-input-text");
    const input = root.ownerDocument.createEvent("CustomEvent");
    input.initCustomEvent("valueChange", true, true, "lin");
    filter.dispatchEvent(input);
    await waitForChanges();

    expect(root.shadowRoot.querySelectorAll(".any-data-table-row").length).toBe(1);
    expect(
      root.shadowRoot.querySelector(".any-data-table-row .any-data-table-cell")
        .textContent
    ).toBe("Linus");
  });

  it("selects rows and emits the selection", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({ columns, value, selectionMode: "multiple", dataKey: "name" });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("rowSelectionChange", (event: any) =>
      events.push(event.detail)
    );

    root.shadowRoot
      .querySelector(".any-data-table-row any-checkbox")
      .shadowRoot.querySelector<HTMLInputElement>("input")
      .click();
    await waitForChanges();

    expect(events.at(-1).selection.map((row: any) => row.name)).toEqual(["Ada"]);
  });

  const rowsOf = (root: HTMLElement) =>
    Array.from(
      root.shadowRoot.querySelectorAll<HTMLTableRowElement>(".any-data-table-row")
    );
  const selectAllBox = (root: HTMLElement) =>
    root.shadowRoot.querySelector(".any-data-table-select-all any-checkbox") as any;
  const nextPage = (root: HTMLElement) =>
    root.shadowRoot
      .querySelector("any-paginator")
      .shadowRoot.querySelector<HTMLButtonElement>(".any-paginator-next")
      .click();
  const filterBy = (root: HTMLElement, text: string) => {
    const event = root.ownerDocument.createEvent("CustomEvent");
    event.initCustomEvent("valueChange", true, true, text);
    root.shadowRoot.querySelector("any-input-text").dispatchEvent(event);
  };

  it("keeps row identity across pages without a dataKey", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({ columns, value, selectionMode: "multiple", paginator: true, rows: 2 });
    await waitForChanges();

    rowsOf(root)[0].click();
    await waitForChanges();
    nextPage(root);
    await waitForChanges();

    // The first row on page 2 has the same render index as "Ada" on page 1.
    const [linus] = rowsOf(root);
    expect(linus.getAttribute("aria-selected")).toBe("false");
    expect((root as any).selection.map((row: any) => row.name)).toEqual(["Ada"]);
  });

  it("matches the selection by dataKey when row objects are replaced", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({
      columns,
      value,
      selectionMode: "multiple",
      dataKey: "name",
      selection: [{ name: "Grace", role: "Admiral" }],
    });
    await waitForChanges();

    await setProps({ value: value.map((row) => ({ ...row })) });
    await waitForChanges();

    expect(rowsOf(root)[1].getAttribute("aria-selected")).toBe("true");
    expect(selectAllBox(root).indeterminate).toBe(true);
    expect(selectAllBox(root).checked).toBe(false);
  });

  it("selects all filtered rows and unselects them again", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({
      columns,
      value,
      selectionMode: "multiple",
      dataKey: "name",
      paginator: true,
      rows: 1,
    });
    await waitForChanges();
    const events: any[] = [];
    root.addEventListener("rowSelectionChange", (event: any) => events.push(event.detail));

    filterBy(root, "a");
    await waitForChanges();

    selectAllBox(root).shadowRoot.querySelector("input").click();
    await waitForChanges();

    // "a" matches Ada and Grace; Linus stays unselected, across both pages.
    expect(events.at(-1).type).toBe("all");
    expect(events.at(-1).selected).toBe(true);
    expect((root as any).selection.map((row: any) => row.name)).toEqual(["Ada", "Grace"]);
    expect(selectAllBox(root).checked).toBe(true);

    selectAllBox(root).shadowRoot.querySelector("input").click();
    await waitForChanges();
    expect((root as any).selection).toEqual([]);
  });

  it("limits select-all to the current page when selectAllScope is page", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({
      columns,
      value,
      selectionMode: "multiple",
      dataKey: "name",
      paginator: true,
      rows: 2,
      selectAllScope: "page",
    });
    await waitForChanges();

    await (root as any).selectAll();
    await waitForChanges();

    expect((root as any).selection.map((row: any) => row.name)).toEqual(["Ada", "Grace"]);
  });

  it("clears the selection through the API and emits both events", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({ columns, value, selectionMode: "multiple", dataKey: "name" });
    await waitForChanges();
    const changes: any[] = [];
    const clears: any[] = [];
    root.addEventListener("rowSelectionChange", (event: any) => changes.push(event.detail));
    root.addEventListener("aOnSelectionClear", (event: any) => clears.push(event.detail));

    await (root as any).selectAll();
    await waitForChanges();
    await (root as any).clearSelection();
    await waitForChanges();

    expect((root as any).selection).toEqual([]);
    expect(changes.at(-1).type).toBe("clear");
    expect(clears).toHaveLength(1);
    expect(clears[0].previous).toHaveLength(3);
    expect(rowsOf(root).every((row) => row.getAttribute("aria-selected") === "false")).toBe(true);

    // Clearing an empty selection is a no-op.
    await (root as any).clearSelection();
    expect(clears).toHaveLength(1);
  });

  it("toggles rows by click and keyboard with the original event", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({ columns, value, selectionMode: "single", dataKey: "name" });
    await waitForChanges();
    const events: any[] = [];
    root.addEventListener("rowSelectionChange", (event: any) => events.push(event.detail));

    rowsOf(root)[1].click();
    await waitForChanges();
    expect(events.at(-1).type).toBe("row");
    expect(events.at(-1).row.name).toBe("Grace");
    expect(events.at(-1).originalEvent.type).toBe("click");
    // No select-all checkbox in single mode.
    expect(selectAllBox(root)).toBeNull();

    const [first] = rowsOf(root);
    expect(first.getAttribute("tabindex")).toBe("0");
    first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    await waitForChanges();
    expect(rowsOf(root)[1].getAttribute("tabindex")).toBe("0");
    expect(rowsOf(root)[0].getAttribute("tabindex")).toBe("-1");

    rowsOf(root)[2].dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await waitForChanges();
    expect(events.at(-1).originalEvent.type).toBe("keydown");
    expect((root as any).selection.map((row: any) => row.name)).toEqual(["Linus"]);
  });

  it("paginates and shows loading/empty states", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({
      columns,
      value,
      paginator: true,
      rows: 2,
      showCurrentPageReport: true,
    });
    await waitForChanges();

    expect(root.shadowRoot.querySelectorAll(".any-data-table-row").length).toBe(2);
    root.shadowRoot
      .querySelector("any-paginator")
      .shadowRoot.querySelector<HTMLButtonElement>(".any-paginator-next")
      .click();
    await waitForChanges();
    expect(root.shadowRoot.querySelectorAll(".any-data-table-row").length).toBe(1);

    await setProps({ loading: true });
    await waitForChanges();
    // Skeleton rows follow the page size and replace the data rows.
    expect(root.shadowRoot.querySelectorAll(".any-data-table-loading-row").length).toBe(2);
    expect(root.shadowRoot.querySelectorAll(".any-data-table-row").length).toBe(0);
    expect(root.shadowRoot.querySelectorAll(".any-data-table-loading-row any-skeleton").length).toBe(4);
    expect(root.shadowRoot.querySelector("table").getAttribute("aria-busy")).toBe("true");
    expect(root.shadowRoot.querySelector(".any-data-table-loading-status").textContent).toContain("Loading");

    await setProps({ loadingRows: 3 });
    await waitForChanges();
    expect(root.shadowRoot.querySelectorAll(".any-data-table-loading-row").length).toBe(3);

    await setProps({ loading: false, value: [] });
    await waitForChanges();
    expect(root.shadowRoot.querySelector("table").hasAttribute("aria-busy")).toBe(false);
    expect(root.shadowRoot.querySelector(".any-data-table-empty-message").textContent).toBe(
      "No records found."
    );
    expect(root.shadowRoot.querySelector(".any-data-table-empty-clear")).toBeNull();
  });

  it("applies density and striped rows", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    await setProps({ columns, value });
    await waitForChanges();
    expect(root.classList.contains("any-data-table-comfortable")).toBe(true);
    expect(root.getAttribute("density")).toBe("comfortable");
    expect(root.shadowRoot.querySelector("table").classList.contains("any-data-table-striped")).toBe(false);

    await setProps({ density: "compact", stripedRows: true });
    await waitForChanges();
    expect(root.classList.contains("any-data-table-compact")).toBe(true);
    expect(root.classList.contains("any-data-table-comfortable")).toBe(false);
    expect(root.getAttribute("density")).toBe("compact");
    expect(root.shadowRoot.querySelector("table").classList.contains("any-data-table-striped")).toBe(true);
  });

  it("explains an empty filter result and clears the column filters", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-data-table></any-data-table>"
    );
    const changes: any[] = [];
    root.addEventListener("filterChange", (event: CustomEvent) => changes.push(event.detail));
    await setProps({ columns, value, filters: { name: { value: "Nobody" } } });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-data-table-empty-message").textContent).toBe(
      "No rows match the filters."
    );
    const clear = root.shadowRoot.querySelector<any>(".any-data-table-empty-clear");
    expect(clear).not.toBeNull();
    clear.dispatchEvent(new CustomEvent("aOnClick"));
    await waitForChanges();
    expect(root.filters).toEqual({});
    expect(changes.at(-1)).toEqual({ filters: {}, filteredCount: 3 });
    expect(root.shadowRoot.querySelectorAll(".any-data-table-row").length).toBe(3);

    // The global filter belongs to the host page, so there is nothing to clear here.
    await setProps({ globalFilter: "zzz" });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-data-table-empty-message").textContent).toBe(
      "No rows match the filters."
    );
    expect(root.shadowRoot.querySelector(".any-data-table-empty-clear")).toBeNull();
  });

  it("offers an empty slot", async () => {
    const { root, setProps, waitForChanges } = await render(
      `<any-data-table><div slot="empty">Nothing yet</div></any-data-table>`
    );
    await setProps({ columns, value: [] });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-data-table-empty slot[name='empty']")).not.toBeNull();
  });

  describe("filters", () => {
    const people = [
      { name: "Ada", role: "Engineer", age: 36 },
      { name: "Grace", role: "Admiral", age: 85 },
      { name: "Linus", role: "Engineer", age: 55 },
      { name: "Margaret", role: "Scientist", age: 88 },
    ];
    const filterColumns = [
      { field: "name", header: "Name", filter: true },
      {
        field: "role",
        header: "Role",
        filter: true,
        filterOptions: [
          { label: "Engineer", value: "Engineer" },
          { label: "Admiral", value: "Admiral" },
          { label: "Scientist", value: "Scientist" },
        ],
      },
      { field: "age", header: "Age", filter: true, filterType: "numeric" },
    ];
    const names = (root: HTMLElement) =>
      rowsOf(root).map((row) => row.querySelector(".any-data-table-cell").textContent);
    const emit = (element: Element, type: string, detail: any) => {
      const event = element.ownerDocument.createEvent("CustomEvent");
      event.initCustomEvent(type, true, true, detail);
      element.dispatchEvent(event);
    };

    it("applies operators from the filters prop and resets to page one", async () => {
      const { root, setProps, waitForChanges } = await render(
        "<any-data-table></any-data-table>"
      );
      await setProps({ columns: filterColumns, value: people, paginator: true, rows: 2, page: 2 });
      await waitForChanges();

      await setProps({ filters: { age: { value: 50, matchMode: "gt" } } });
      await waitForChanges();
      expect((root as any).page).toBe(1);
      expect(names(root)).toEqual(["Grace", "Linus"]);

      await setProps({
        filters: {
          age: { value: [40, 86], matchMode: "between" },
          role: { value: ["Engineer", "Admiral"], matchMode: "in" },
        },
      });
      await waitForChanges();
      expect(names(root)).toEqual(["Grace", "Linus"]);
      expect(root.shadowRoot.querySelector(".any-data-table-filter-status").textContent).toBe(
        "2 rows match the filters"
      );
    });

    it("updates filters from the filter row and summarises the in filter", async () => {
      const { root, setProps, waitForChanges } = await render(
        "<any-data-table></any-data-table>"
      );
      await setProps({ columns: filterColumns, value: people });
      await waitForChanges();
      const events: any[] = [];
      root.addEventListener("filterChange", (event: any) => events.push(event.detail));

      emit(root.shadowRoot.querySelector(".any-data-table-filter-row any-input-text"), "valueChange", "a");
      await waitForChanges();
      expect(events.at(-1)).toEqual({
        filters: { name: { matchMode: "contains", value: "a" } },
        field: "name",
        filteredCount: 3,
      });

      emit(root.shadowRoot.querySelector(".any-data-table-filter-row any-input-number"), "aOnInput", {
        value: 85,
      });
      await waitForChanges();
      expect(names(root)).toEqual(["Grace"]);

      const summary = root.shadowRoot.querySelector<any>(".any-data-table-filter-summary");
      expect(summary.label).toBe("Any");
      await setProps({ filters: { role: { value: ["Admiral"], matchMode: "in" } } });
      await waitForChanges();
      expect(summary.label).toBe("Admiral");
    });

    it("edits a filter in the column menu and applies or clears it", async () => {
      const { root, setProps, waitForChanges } = await render(
        "<any-data-table></any-data-table>"
      );
      await setProps({ columns: filterColumns, value: people, filterDisplay: "menu" });
      await waitForChanges();

      expect(root.shadowRoot.querySelector(".any-data-table-filter-row")).toBeNull();
      const buttons = root.shadowRoot.querySelectorAll<HTMLButtonElement>(
        ".any-data-table-filter-menu-button"
      );
      expect(buttons.length).toBe(3);
      const menu = root.shadowRoot.querySelector<HTMLElement>(".any-data-table-filter-menu");
      expect(menu.hidden).toBe(true);

      buttons[0].click();
      await waitForChanges();
      expect(menu.hidden).toBe(false);
      expect(menu.getAttribute("aria-label")).toBe("Filter Name");
      expect(buttons[0].getAttribute("aria-expanded")).toBe("true");

      emit(menu.querySelector("any-dropdown"), "valueChange", { value: "startsWith" });
      await waitForChanges();
      emit(menu.querySelector("any-input-text"), "valueChange", "li");
      await waitForChanges();
      // Nothing is applied before "Apply".
      expect(names(root)).toEqual(["Ada", "Grace", "Linus", "Margaret"]);

      emit(menu.querySelectorAll("any-button")[1], "aOnClick", {});
      await waitForChanges();
      expect(names(root)).toEqual(["Linus"]);
      expect(menu.hidden).toBe(true);
      expect((root as any).filters).toEqual({ name: { matchMode: "startsWith", value: "li" } });
      expect(buttons[0].classList.contains("any-data-table-filter-menu-button-active")).toBe(true);
      expect(buttons[0].getAttribute("aria-label")).toBe("Filter Name (active)");

      buttons[0].click();
      await waitForChanges();
      emit(menu.querySelectorAll("any-button")[0], "aOnClick", {});
      await waitForChanges();
      expect(names(root)).toEqual(["Ada", "Grace", "Linus", "Margaret"]);
      expect(menu.hidden).toBe(true);
    });

    it("hides columns, keeps one visible and lists them in the chooser", async () => {
      const { root, setProps, waitForChanges } = await render(
        "<any-data-table></any-data-table>"
      );
      await setProps({
        columns: [...filterColumns, { field: "id", header: "Id", hideable: false }],
        value: people,
        showColumnChooser: true,
        hiddenColumns: ["role"],
      });
      await waitForChanges();
      const headers = () =>
        Array.from(root.shadowRoot.querySelectorAll(".any-data-table-header-cell")).map((th) =>
          th.textContent.trim()
        );
      expect(headers()).toEqual(["Name", "Age", "Id"]);
      expect(rowsOf(root)[0].querySelectorAll(".any-data-table-cell").length).toBe(3);

      const events: any[] = [];
      root.addEventListener("columnVisibilityChange", (event: any) => events.push(event.detail));
      await (root as any).setColumnVisible("age", false);
      await waitForChanges();
      expect(headers()).toEqual(["Name", "Id"]);
      expect(events.at(-1)).toEqual({ hiddenColumns: ["role", "age"], column: "age", visible: false });

      // The chooser lists only hideable columns and toggles them.
      const button = root.shadowRoot.querySelector<any>(".any-data-table-column-chooser-button");
      expect(button.label).toBe("Columns (2/4)");
      emit(button, "aOnClick", {});
      await waitForChanges();
      const chooser = root.shadowRoot.querySelector<HTMLElement>(".any-data-table-column-chooser");
      expect(chooser.hidden).toBe(false);
      const boxes = Array.from(chooser.querySelectorAll<any>("any-checkbox"));
      expect(boxes.map((box) => box.label)).toEqual(["Name", "Role", "Age"]);
      expect(boxes.map((box) => box.checked)).toEqual([true, false, false]);

      emit(boxes[1], "valueChange", { checked: true });
      await waitForChanges();
      expect(headers()).toEqual(["Name", "Role", "Id"]);
      expect((root as any).hiddenColumns).toEqual(["age"]);

      // An echo of the current state changes nothing.
      emit(boxes[1], "valueChange", { checked: true });
      await waitForChanges();
      expect(events.length).toBe(2);

      // The last visible column cannot be hidden.
      await setProps({ hiddenColumns: ["role", "age", "id"] });
      await waitForChanges();
      expect(headers()).toEqual(["Name"]);
      await (root as any).setColumnVisible("name", false);
      await waitForChanges();
      expect(headers()).toEqual(["Name"]);
      expect(chooser.querySelector<any>("any-checkbox").disabled).toBe(true);
    });

    it("renders the toolbar for slotted content without the column chooser", async () => {
      const { root, setProps, waitForChanges } = await render(
        `<any-data-table><span slot="toolbar">Actions</span></any-data-table>`
      );
      await setProps({ columns, value });
      await waitForChanges();
      expect(root.shadowRoot.querySelector(".any-data-table-toolbar slot[name='toolbar']")).not.toBeNull();
      expect(root.shadowRoot.querySelector(".any-data-table-column-chooser-button")).toBeNull();
    });

    it("renders footer aggregates over the filtered rows or the page", async () => {
      const { root, setProps, waitForChanges } = await render(
        "<any-data-table></any-data-table>"
      );
      await setProps({
        columns: [
          { field: "name", header: "Name", aggregate: "count", footer: "People" },
          { field: "role", header: "Role", footer: "—" },
          { field: "age", header: "Age", aggregate: "average", aggregateFormat: (value: number) => `${value} y` },
        ],
        value: people,
        paginator: true,
        rows: 2,
      });
      await waitForChanges();
      const footer = () =>
        Array.from(root.shadowRoot.querySelectorAll(".any-data-table-footer-cell")).map((td) =>
          td.textContent.trim()
        );
      expect(footer()).toEqual(["People4", "—", "Average66 y"]);

      await setProps({ filters: { role: { value: "Engineer", matchMode: "equals" } } });
      await waitForChanges();
      expect(footer()).toEqual(["People2", "—", "Average45.5 y"]);

      await setProps({ filters: {}, aggregateScope: "page" });
      await waitForChanges();
      expect(footer()).toEqual(["People2", "—", "Average60.5 y"]);
    });

    it("sets and clears filters through the API", async () => {
      const { root, setProps, waitForChanges } = await render(
        "<any-data-table></any-data-table>"
      );
      await setProps({ columns: filterColumns, value: people });
      await waitForChanges();
      const events: any[] = [];
      root.addEventListener("filterChange", (event: any) => events.push(event.detail));

      await (root as any).setFilter("age", 85, "gte");
      await waitForChanges();
      expect(names(root)).toEqual(["Grace", "Margaret"]);
      expect(events.at(-1).filteredCount).toBe(2);

      await (root as any).setFilter("name", "mar");
      await waitForChanges();
      expect(names(root)).toEqual(["Margaret"]);

      await (root as any).clearFilters();
      await waitForChanges();
      expect(names(root)).toHaveLength(4);
      expect(events.at(-1)).toEqual({ filters: {}, filteredCount: 4 });
    });
  });
});
