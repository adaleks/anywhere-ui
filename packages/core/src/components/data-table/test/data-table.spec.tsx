import { describe, it, expect, render } from "@stencil/vitest";
import "../data-table";
import "../../paginator/paginator";
import "../../input-text/input-text";
import "../../checkbox/checkbox";
import "../../button/button";
import "../../input-number/input-number";
import "../../skeleton/skeleton";
import "../../chip/chip";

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

    describe("multiple sort", () => {
      const tasks = [
        { task: "B", priority: "Low", due: 2 },
        { task: "A", priority: "High", due: 3 },
        { task: "C", priority: "High", due: 1 },
        { task: "D", priority: "Medium", due: 1 },
      ];
      const rank = { High: 0, Medium: 1, Low: 2 };
      const taskColumns = [
        { field: "task", header: "Task", sortable: true },
        {
          field: "priority",
          header: "Priority",
          sortable: true,
          sortCompare: (left: string, right: string) => rank[left] - rank[right],
        },
        { field: "due", header: "Due", sortable: true },
      ];
      const tasksOf = (root: HTMLElement) =>
        Array.from(root.shadowRoot.querySelectorAll(".any-data-table-row")).map(
          (row) => row.querySelector(".any-data-table-cell").textContent
        );

      it("sorts by every column in multiSortMeta with custom comparators", async () => {
        const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
        await setProps({
          columns: taskColumns,
          value: tasks,
          sortMode: "multiple",
          multiSortMeta: [
            { field: "priority", order: 1 },
            { field: "due", order: -1 },
          ],
        });
        await waitForChanges();
        expect(tasksOf(root)).toEqual(["A", "C", "D", "B"]);
        const badges = Array.from(root.shadowRoot.querySelectorAll(".any-data-table-sort-badge"));
        expect(badges.map((badge) => badge.querySelector("[aria-hidden]").textContent)).toEqual(["1", "2"]);
        const headers = Array.from(root.shadowRoot.querySelectorAll("th[aria-sort]")).map((th) =>
          th.getAttribute("aria-sort")
        );
        // Only the primary sort column announces a direction.
        expect(headers).toEqual(["none", "ascending", "none"]);
      });

      it("adds, flips and removes columns with Ctrl+click and resets with a plain click", async () => {
        const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
        await setProps({ columns: taskColumns, value: tasks, sortMode: "multiple" });
        await waitForChanges();
        const events: any[] = [];
        root.addEventListener("sortChange", (event: any) => events.push(event.detail));
        const sortButton = (index: number) =>
          root.shadowRoot.querySelectorAll<HTMLButtonElement>(".any-data-table-sort")[index];
        const click = async (index: number, ctrlKey = false) => {
          sortButton(index).dispatchEvent(new MouseEvent("click", { bubbles: true, ctrlKey }));
          await waitForChanges();
        };

        await click(1);
        await click(2, true);
        expect(events.at(-1).multiSortMeta).toEqual([
          { field: "priority", order: 1 },
          { field: "due", order: 1 },
        ]);
        expect(tasksOf(root)).toEqual(["C", "A", "D", "B"]);

        await click(2, true);
        expect(events.at(-1)).toMatchObject({ field: "due", order: -1 });
        await click(2, true);
        expect(events.at(-1)).toMatchObject({ field: "due", order: null });
        expect((root as any).multiSortMeta).toEqual([{ field: "priority", order: 1 }]);

        await click(0);
        expect((root as any).multiSortMeta).toEqual([{ field: "task", order: 1 }]);
        expect(tasksOf(root)).toEqual(["A", "B", "C", "D"]);
      });

      it("keeps empty values last in both directions", async () => {
        const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
        const rows = [{ task: "x", due: 2 }, { task: "y", due: null }, { task: "z", due: 10 }];
        await setProps({ columns: taskColumns, value: rows, sortField: "due", sortOrder: 1 });
        await waitForChanges();
        expect(tasksOf(root)).toEqual(["x", "z", "y"]);
        await setProps({ sortOrder: -1 });
        await waitForChanges();
        expect(tasksOf(root)).toEqual(["z", "x", "y"]);
      });
    });

    describe("lazy mode", () => {
      const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

      it("emits one aOnLazyLoad per change and leaves paging, sorting and filtering to the server", async () => {
        const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
        const requests: any[] = [];
        root.addEventListener("aOnLazyLoad", (event: any) => requests.push(event.detail));
        await setProps({
          columns,
          value: [{ name: "Zed", role: "Server" }, { name: "Amy", role: "Server" }],
          totalRecords: 42,
          paginator: true,
          rows: 2,
          lazy: true,
        });
        await waitForChanges();
        await wait();
        expect(requests).toHaveLength(1);
        expect(requests[0]).toEqual({
          first: 0,
          rows: 2,
          page: 1,
          sortField: null,
          sortOrder: 1,
          multiSortMeta: [],
          filters: {},
          globalFilter: "",
        });
        // The server's order and page are rendered as they are.
        expect(names(root)).toEqual(["Zed", "Amy"]);

        root.shadowRoot.querySelector<HTMLButtonElement>(".any-data-table-sort").click();
        await waitForChanges();
        await wait();
        expect(requests.at(-1)).toMatchObject({ sortField: "name", sortOrder: 1, first: 0 });
        expect(names(root)).toEqual(["Zed", "Amy"]);

        await setProps({ page: 3 });
        await waitForChanges();
        await wait();
        expect(requests.at(-1)).toMatchObject({ page: 3, first: 4 });

        // A filter resets the page: both changes make one request.
        const count = requests.length;
        await (root as any).setFilter("name", "a");
        await waitForChanges();
        await wait();
        expect(requests).toHaveLength(count + 1);
        expect(requests.at(-1)).toMatchObject({
          page: 1,
          filters: { name: { value: "a", matchMode: "contains" } },
        });

        // Setting the same state again does not repeat the request.
        await setProps({ page: 1 });
        await waitForChanges();
        await wait();
        expect(requests).toHaveLength(count + 1);
      });

      it("debounces the filter row by filterDelay", async () => {
        const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
        await setProps({ columns, value, filterDelay: 40 });
        await waitForChanges();
        const events: any[] = [];
        root.addEventListener("filterChange", (event: any) => events.push(event.detail));
        const input = root.shadowRoot.querySelector("any-input-text.any-data-table-filter");
        input.dispatchEvent(new CustomEvent("valueChange", { detail: "a" }));
        input.dispatchEvent(new CustomEvent("valueChange", { detail: "ad" }));
        // Nothing is applied while the user is still typing.
        expect(events).toHaveLength(0);
        expect((root as any).filters).toEqual({});
        await wait(80);
        await waitForChanges();
        expect(events).toHaveLength(1);
        expect(events[0].filters.name.value).toBe("ad");
        expect(names(root)).toEqual(["Ada"]);
      });
    });

    describe("filter chips", () => {
      it("lists the active filters and removes them one by one or all at once", async () => {
        const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
        await setProps({
          columns: [
            { field: "name", header: "Name", filter: true },
            { field: "age", header: "Age", filter: true, filterType: "numeric" },
          ],
          value: people,
          showFilterChips: true,
          filters: {
            name: { value: "a", matchMode: "contains" },
            age: { value: [80, null], matchMode: "between" },
          },
        });
        await waitForChanges();
        const chips = () =>
          Array.from(root.shadowRoot.querySelectorAll<any>(".any-data-table-filter-chip"));
        expect(chips().map((chip) => chip.label)).toEqual(['Name: contains "a"', "Age: ≥ 80"]);
        expect(root.shadowRoot.querySelector(".any-data-table-filter-chips-clear")).not.toBeNull();

        const remove = new CustomEvent("aOnRemove", { cancelable: true });
        chips()[0].dispatchEvent(remove);
        await waitForChanges();
        expect(remove.defaultPrevented).toBe(true);
        expect(Object.keys((root as any).filters)).toEqual(["age"]);
        expect(chips()).toHaveLength(1);
        // A single filter needs no "Clear all".
        expect(root.shadowRoot.querySelector(".any-data-table-filter-chips-clear")).toBeNull();

        await (root as any).clearFilters();
        await waitForChanges();
        expect(root.shadowRoot.querySelector(".any-data-table-filter-chips")).toBeNull();
      });
    });

    describe("state persistence", () => {
      it("saves the state under stateKey and clears it", async () => {
        // Node 26 shadows the jsdom storage; give the window a working one.
        const items = new Map<string, string>();
        const storage = {
          getItem: (key: string) => (items.has(key) ? items.get(key) : null),
          setItem: (key: string, value: string) => void items.set(key, String(value)),
          removeItem: (key: string) => void items.delete(key),
        };
        const previous = Object.getOwnPropertyDescriptor(window, "localStorage");
        Object.defineProperty(window, "localStorage", { configurable: true, value: storage });
        const saved = () => JSON.parse(storage.getItem("spec-table"));

        const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
        await setProps({ columns, value, paginator: true, rows: 1, stateKey: "spec-table" });
        await waitForChanges();
        root.shadowRoot.querySelector<HTMLButtonElement>(".any-data-table-sort").click();
        await waitForChanges();
        expect(saved()).toMatchObject({ sortField: "name", sortOrder: 1, rows: 1 });

        await (root as any).setFilter("name", "a");
        await (root as any).setColumnVisible("role", false);
        await waitForChanges();
        expect(saved()).toMatchObject({
          page: 1,
          filters: { name: { value: "a", matchMode: "contains" } },
          hiddenColumns: ["role"],
        });
        expect(await (root as any).getState()).toEqual(saved());

        await (root as any).clearState();
        expect(storage.getItem("spec-table")).toBeNull();
        if (previous) Object.defineProperty(window, "localStorage", previous);
        else delete (window as any).localStorage;
      });

      it("restores a saved state when stateKey is set and emits aOnStateRestore", async () => {
        const items = new Map<string, string>([
          [
            "spec-restore",
            JSON.stringify({
              page: 2,
              rows: 1,
              sortField: "name",
              sortOrder: -1,
              filters: { name: { value: "a", matchMode: "contains" } },
              hiddenColumns: ["role"],
            }),
          ],
        ]);
        const storage = {
          getItem: (key: string) => (items.has(key) ? items.get(key) : null),
          setItem: (key: string, value: string) => void items.set(key, String(value)),
          removeItem: (key: string) => void items.delete(key),
        };
        const previous = Object.getOwnPropertyDescriptor(window, "sessionStorage");
        Object.defineProperty(window, "sessionStorage", { configurable: true, value: storage });

        const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
        const restored: any[] = [];
        root.addEventListener("aOnStateRestore", (event: any) => restored.push(event.detail));
        await setProps({ columns, value, paginator: true, stateStorage: "session" });
        await setProps({ stateKey: "spec-restore" });
        await waitForChanges();

        expect(restored).toHaveLength(1);
        expect(restored[0]).toMatchObject({ page: 2, rows: 1, sortField: "name", sortOrder: -1 });
        expect((root as any).hiddenColumns).toEqual(["role"]);
        // Names containing "a", descending, one per page: page 2 is "Ada".
        expect(names(root)).toEqual(["Ada"]);
        if (previous) Object.defineProperty(window, "sessionStorage", previous);
        else delete (window as any).sessionStorage;
      });
    });
  });
  describe("rows", () => {
    const people = [
      { id: 1, name: "Ada", team: "Core", age: 36 },
      { id: 2, name: "Grace", team: "Ops", age: 45 },
      { id: 3, name: "Linus", team: "Core", age: 28 },
      { id: 4, name: "Ken", team: "Ops", age: 51 },
    ];
    const peopleColumns = [
      { field: "name", header: "Name" },
      { field: "team", header: "Team" },
      { field: "age", header: "Age" },
    ];
    const key = (type: string, init: KeyboardEventInit = {}) =>
      new KeyboardEvent("keydown", { key: type, bubbles: true, ...init });

    it("emits row click, double-click and context menu events and styles rows", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({
        columns: peopleColumns,
        value: people,
        dataKey: "id",
        rowClass: (row: any) => (row.age > 50 ? "senior" : ""),
        rowStyle: (row: any) => (row.team === "Ops" ? { fontWeight: "600" } : null),
      });
      await waitForChanges();
      const log: string[] = [];
      root.addEventListener("aOnRowClick", (event: any) => log.push("click " + event.detail.row.name));
      root.addEventListener("aOnRowDblClick", (event: any) => log.push("dbl " + event.detail.rowIndex));
      root.addEventListener("aOnRowContextMenu", (event: any) => {
        log.push("ctx " + event.detail.row.name);
        event.detail.originalEvent.preventDefault();
      });

      rowsOf(root)[1].click();
      rowsOf(root)[2].dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
      const menu = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 50 });
      rowsOf(root)[3].dispatchEvent(menu);
      await waitForChanges();

      expect(log).toEqual(["click Grace", "dbl 2", "ctx Ken"]);
      expect(menu.defaultPrevented).toBe(true);
      expect((root as any).contextMenuSelection.name).toBe("Ken");
      expect(rowsOf(root)[3].classList.contains("any-data-table-row-contextmenu")).toBe(true);
      expect(rowsOf(root)[3].classList.contains("senior")).toBe(true);
      expect(rowsOf(root)[0].classList.contains("senior")).toBe(false);
      expect(rowsOf(root)[1].style.fontWeight).toBe("600");
    });

    it("selects a range with Shift+click in multiple mode", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({ columns: peopleColumns, value: people, dataKey: "id", selectionMode: "multiple" });
      await waitForChanges();
      const events: any[] = [];
      root.addEventListener("rowSelectionChange", (event: any) => events.push(event.detail));

      rowsOf(root)[0].click();
      await waitForChanges();
      rowsOf(root)[2].dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
      await waitForChanges();

      expect(events.at(-1).type).toBe("range");
      expect((root as any).selection.map((row: any) => row.name)).toEqual(["Ada", "Grace", "Linus"]);

      // Shift+Space on a focused row extends the range too.
      rowsOf(root)[3].dispatchEvent(key(" ", { shiftKey: true }));
      await waitForChanges();
      expect((root as any).selection.map((row: any) => row.name)).toEqual(["Ada", "Grace", "Linus", "Ken"]);
    });

    it("selects cells by click, Ctrl+click, Shift+click and the keyboard", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({ columns: peopleColumns, value: people, dataKey: "id", selectionMode: "cell" });
      await waitForChanges();
      const events: any[] = [];
      root.addEventListener("cellSelectionChange", (event: any) => events.push(event.detail));
      const cell = (row: number, col: number) =>
        rowsOf(root)[row].querySelectorAll<HTMLElement>("td.any-data-table-cell")[col];
      const selected = () =>
        (root as any).selection.map((item: any) => `${item.row.name}:${item.field}`);

      // No checkbox column; the table is a grid with one tab stop.
      expect(root.shadowRoot.querySelector(".any-data-table-selection-cell")).toBeNull();
      expect(root.shadowRoot.querySelector("table").getAttribute("role")).toBe("grid");
      expect(root.shadowRoot.querySelectorAll('td[tabindex="0"]')).toHaveLength(1);

      cell(0, 0).click();
      await waitForChanges();
      expect(selected()).toEqual(["Ada:name"]);
      cell(1, 1).dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
      await waitForChanges();
      expect(selected()).toEqual(["Ada:name", "Ada:team", "Grace:name", "Grace:team"]);
      cell(3, 2).dispatchEvent(new MouseEvent("click", { bubbles: true, ctrlKey: true }));
      await waitForChanges();
      expect(selected()).toHaveLength(5);
      expect(events.at(-1)).toMatchObject({ selected: true, cell: { field: "age" } });
      expect(cell(3, 2).getAttribute("aria-selected")).toBe("true");

      // Arrow keys move the tab stop; Enter selects the focused cell.
      cell(0, 0).dispatchEvent(key("ArrowRight"));
      await waitForChanges();
      expect(cell(0, 1).getAttribute("tabindex")).toBe("0");
      cell(0, 1).dispatchEvent(key("End", { ctrlKey: true }));
      await waitForChanges();
      expect(cell(3, 2).getAttribute("tabindex")).toBe("0");
      cell(3, 2).dispatchEvent(key("Enter"));
      await waitForChanges();
      expect(selected()).toEqual(["Ken:age"]);
    });

    it("expands rows with the toggler and the keyboard", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({
        columns: [{ expander: true }, ...peopleColumns],
        value: people,
        dataKey: "id",
        rowExpansion: (row: any) => `Details of ${row.name}`,
      });
      await waitForChanges();
      const toggles: any[] = [];
      root.addEventListener("aOnRowToggle", (event: any) => toggles.push(event.detail));
      const expansions = () =>
        Array.from(root.shadowRoot.querySelectorAll(".any-data-table-row-expansion")).map((row) =>
          row.textContent.trim()
        );
      const toggler = (index: number) =>
        rowsOf(root)[index].querySelector<HTMLButtonElement>(".any-data-table-row-toggler");

      expect(toggler(0).getAttribute("aria-label")).toBe("Expand Ada");
      // The expander column is not offered in the column chooser and is focusable.
      expect(rowsOf(root)[0].getAttribute("tabindex")).toBe("0");

      toggler(1).click();
      await waitForChanges();
      expect(expansions()).toEqual(["Details of Grace"]);
      expect(toggles.at(-1)).toMatchObject({ expanded: true, row: { name: "Grace" } });
      expect(toggler(1).getAttribute("aria-expanded")).toBe("true");

      rowsOf(root)[0].dispatchEvent(key("ArrowRight"));
      await waitForChanges();
      expect(expansions()).toEqual(["Details of Ada", "Details of Grace"]);
      rowsOf(root)[1].dispatchEvent(key("ArrowLeft"));
      await waitForChanges();
      expect(expansions()).toEqual(["Details of Ada"]);
      expect((root as any).expandedRows.map((row: any) => row.name)).toEqual(["Ada"]);
    });

    it("groups rows with headers, footers and collapsible groups", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({
        columns: peopleColumns,
        value: people,
        groupRowsBy: "team",
        expandableRowGroups: true,
        groupFooter: (team: string, rows: any[]) => `${team}: ${rows.length}`,
      });
      await waitForChanges();
      const toggles: any[] = [];
      root.addEventListener("aOnRowGroupToggle", (event: any) => toggles.push(event.detail));
      const headers = () =>
        Array.from(root.shadowRoot.querySelectorAll(".any-data-table-row-group-label")).map(
          (label) => label.textContent
        );
      const footers = () =>
        Array.from(root.shadowRoot.querySelectorAll(".any-data-table-row-group-footer")).map(
          (row) => row.textContent
        );

      expect(headers()).toEqual(["Core", "Ops"]);
      expect(footers()).toEqual(["Core: 2", "Ops: 2"]);
      // Rows are sorted by the group field, so each group is contiguous.
      expect(rowsOf(root).map((row) => row.querySelector("td").textContent)).toEqual([
        "Ada",
        "Linus",
        "Grace",
        "Ken",
      ]);

      root.shadowRoot.querySelector<HTMLButtonElement>(".any-data-table-row-group-toggle").click();
      await waitForChanges();
      expect(toggles.at(-1)).toMatchObject({ group: "Core", expanded: false, expandedRowGroups: ["Ops"] });
      expect(rowsOf(root).map((row) => row.querySelector("td").textContent)).toEqual(["Grace", "Ken"]);
      expect(footers()).toEqual(["Ops: 2"]);
      expect(
        root.shadowRoot.querySelector(".any-data-table-row-group-toggle").getAttribute("aria-expanded")
      ).toBe("false");
    });

    it("reorders rows from the drag handle with the keyboard and announces the move", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({ columns: [{ rowReorder: true }, ...peopleColumns], value: people.slice() });
      await waitForChanges();
      const moves: any[] = [];
      root.addEventListener("aOnRowReorder", (event: any) => moves.push(event.detail));
      const order = () => (root as any).value.map((row: any) => row.name);
      const handle = (index: number) =>
        rowsOf(root)[index].querySelector<HTMLElement>(".any-data-table-row-handle");

      expect(handle(0).getAttribute("aria-label")).toBe("Move Ada");
      handle(0).dispatchEvent(key("ArrowDown"));
      await waitForChanges();
      expect(order()).toEqual(["Grace", "Ada", "Linus", "Ken"]);
      expect(moves.at(-1)).toMatchObject({ dragIndex: 0, dropIndex: 1, row: { name: "Ada" } });
      expect(root.shadowRoot.querySelector(".any-data-table-announcement").textContent).toBe(
        "Ada moved to position 2 of 4"
      );

      // Alt+Arrow on a focused row moves it too; the first row cannot move up.
      rowsOf(root)[3].dispatchEvent(key("ArrowUp", { altKey: true }));
      await waitForChanges();
      expect(order()).toEqual(["Grace", "Ada", "Ken", "Linus"]);
      handle(0).dispatchEvent(key("ArrowUp"));
      await waitForChanges();
      expect(moves).toHaveLength(2);
    });
  });
  describe("columns", () => {
    const people = [
      { id: 1, name: "Ada", team: "Core", q1: 1, q2: 2, total: 3 },
      { id: 2, name: "Grace", team: "Ops", q1: 4, q2: 5, total: 9 },
    ];
    const headerKeys = (root: HTMLElement) =>
      Array.from(root.shadowRoot.querySelectorAll("th[data-column-key]")).map((th) =>
        th.getAttribute("data-column-key")
      );
    const key = (type: string, init: KeyboardEventInit = {}) =>
      new KeyboardEvent("keydown", { key: type, bubbles: true, ...init });

    it("renders grouped headers with colspan and rowspan that follow hidden columns", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({
        value: people,
        selectionMode: "multiple",
        columns: [
          { field: "name", header: "Name" },
          { field: "q1", header: "Q1", group: ["Sales", "H1"] },
          { field: "q2", header: "Q2", group: ["Sales", "H1"] },
          { field: "total", header: "Total", group: "Sales" },
        ],
      });
      await waitForChanges();
      const headRows = () => Array.from(root.shadowRoot.querySelectorAll("thead tr:not(.any-data-table-filter-row)"));
      const groups = () =>
        Array.from(root.shadowRoot.querySelectorAll<HTMLTableCellElement>(".any-data-table-header-group")).map(
          (th) => `${th.textContent}:${th.colSpan}`
        );

      expect(headRows()).toHaveLength(3);
      expect(groups()).toEqual(["Sales:3", "H1:2"]);
      const name = root.shadowRoot.querySelector<HTMLTableCellElement>('th[data-column-key="name"]');
      const total = root.shadowRoot.querySelector<HTMLTableCellElement>('th[data-column-key="total"]');
      expect(name.rowSpan).toBe(3);
      expect(total.rowSpan).toBe(2);
      expect(root.shadowRoot.querySelector<HTMLTableCellElement>(".any-data-table-select-all").rowSpan).toBe(3);
      expect(root.shadowRoot.querySelector(".any-data-table-header-group").getAttribute("scope")).toBe("colgroup");

      await setProps({ hiddenColumns: ["q2"] });
      await waitForChanges();
      expect(groups()).toEqual(["Sales:2", "H1:1"]);
    });

    it("resizes columns from the keyboard in fit and expand mode", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({
        value: people,
        resizableColumns: true,
        columns: [
          { field: "name", header: "Name", minWidth: 150 },
          { field: "team", header: "Team", minWidth: 120 },
          { field: "total", header: "Total" },
        ],
        columnWidths: { name: 200, team: 200, total: 200 },
      });
      await waitForChanges();
      const events: any[] = [];
      root.addEventListener("aOnColumnResize", (event: any) => events.push(event.detail));
      const resizers = () =>
        Array.from(root.shadowRoot.querySelectorAll<HTMLElement>(".any-data-table-column-resizer"));

      // Fit mode: no resizer on the last column, and the table switches to a fixed layout.
      expect(resizers()).toHaveLength(2);
      expect(resizers()[0].getAttribute("role")).toBe("separator");
      expect(resizers()[0].getAttribute("aria-valuenow")).toBe("200");
      expect(root.shadowRoot.querySelector("table").style.tableLayout).toBe("fixed");
      expect(root.shadowRoot.querySelectorAll("colgroup col")).toHaveLength(3);

      resizers()[0].dispatchEvent(key("ArrowRight"));
      await waitForChanges();
      expect((root as any).columnWidths).toEqual({ name: 208, team: 192, total: 200 });
      expect(events.at(-1)).toMatchObject({ column: "name", width: 208 });

      // The neighbour stops at its minimum width; the column keeps the rest.
      resizers()[0].dispatchEvent(key("ArrowRight", { shiftKey: true }));
      resizers()[0].dispatchEvent(key("ArrowRight", { shiftKey: true }));
      resizers()[0].dispatchEvent(key("ArrowRight", { shiftKey: true }));
      await waitForChanges();
      expect((root as any).columnWidths).toEqual({ name: 280, team: 120, total: 200 });

      resizers()[0].dispatchEvent(key("Home"));
      await waitForChanges();
      expect((root as any).columnWidths.name).toBe(150);

      // Expand mode: only the column changes and the table gets a set width.
      await setProps({ columnResizeMode: "expand", columnWidths: { name: 200, team: 200, total: 200 } });
      await waitForChanges();
      expect(resizers()).toHaveLength(3);
      resizers()[2].dispatchEvent(key("ArrowLeft"));
      await waitForChanges();
      expect((root as any).columnWidths).toEqual({ name: 200, team: 200, total: 192 });
      expect(root.shadowRoot.querySelector("table").style.width).toBe("592px");
    });

    it("reorders columns with Alt+Arrow keys and keeps pinned columns at their edges", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({
        value: people,
        selectionMode: "multiple",
        reorderableColumns: true,
        columns: [
          { field: "total", header: "Total", frozen: "end" },
          { field: "team", header: "Team" },
          { field: "q1", header: "Q1" },
          { field: "name", header: "Name", frozen: true },
        ],
      });
      await waitForChanges();
      const events: any[] = [];
      root.addEventListener("aOnColumnReorder", (event: any) => events.push(event.detail));
      const header = (field: string) =>
        root.shadowRoot.querySelector<HTMLElement>(`th[data-column-key="${field}"]`);

      expect(headerKeys(root)).toEqual(["name", "team", "q1", "total"]);
      expect(header("name").classList.contains("any-data-table-frozen-start-edge")).toBe(true);
      expect(header("total").classList.contains("any-data-table-frozen-end-edge")).toBe(true);
      // The selection column is pinned with the start columns.
      expect(root.shadowRoot.querySelector(".any-data-table-select-all").classList.contains("any-data-table-frozen")).toBe(true);
      expect(root.shadowRoot.querySelector("td.any-data-table-frozen")).not.toBeNull();
      // Pinned headers cannot be moved; the others are focusable.
      expect(header("name").getAttribute("tabindex")).toBeNull();
      expect(header("team").getAttribute("tabindex")).toBe("0");

      header("team").dispatchEvent(key("ArrowRight", { altKey: true }));
      await waitForChanges();
      expect(headerKeys(root)).toEqual(["name", "q1", "team", "total"]);
      expect(events.at(-1)).toMatchObject({ column: "team", columnOrder: ["total", "q1", "team", "name"] });
      expect(root.shadowRoot.querySelector(".any-data-table-announcement").textContent).toBe(
        "Team moved to position 3 of 4"
      );

      // Moving onto a pinned column does nothing.
      header("team").dispatchEvent(key("ArrowRight", { altKey: true }));
      header("q1").dispatchEvent(key("ArrowLeft", { altKey: true }));
      await waitForChanges();
      expect(events).toHaveLength(1);
    });

    it("saves and restores column widths and order with the state", async () => {
      const storage = new Map<string, string>();
      const mock = {
        getItem: (name: string) => storage.get(name) ?? null,
        setItem: (name: string, value: string) => storage.set(name, value),
        removeItem: (name: string) => storage.delete(name),
      };
      const previous = Object.getOwnPropertyDescriptor(window, "localStorage");
      Object.defineProperty(window, "localStorage", { configurable: true, value: mock });

      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({
        value: people,
        columns: [
          { field: "name", header: "Name" },
          { field: "team", header: "Team" },
        ],
        stateKey: "spec-columns",
      });
      await setProps({ columnOrder: ["team", "name"], columnWidths: { name: 180 } });
      await waitForChanges();
      expect(JSON.parse(storage.get("spec-columns"))).toMatchObject({
        columnOrder: ["team", "name"],
        columnWidths: { name: 180 },
      });

      storage.set(
        "spec-columns-2",
        JSON.stringify({ columnOrder: ["team", "name"], columnWidths: { team: 150 } })
      );
      await setProps({ stateKey: "spec-columns-2" });
      await waitForChanges();
      expect(headerKeys(root)).toEqual(["team", "name"]);
      expect((root as any).columnWidths).toEqual({ team: 150 });
      if (previous) Object.defineProperty(window, "localStorage", previous);
      else delete (window as any).localStorage;
    });
  });
  describe("editing", () => {
    const people = () => [
      { id: 1, name: "Ada", age: 36, team: "Core", info: { city: "London" } },
      { id: 2, name: "Grace", age: 45, team: "Ops", info: { city: "New York" } },
    ];
    const columns = [
      { field: "name", header: "Name", editor: "text", required: true },
      {
        field: "age",
        header: "Age",
        editor: "number",
        validator: (value: number) => (value < 18 ? "Must be 18 or older" : null),
      },
      { field: "team", header: "Team" },
      { field: "info.city", header: "City", editor: "text" },
    ];
    const key = (type: string, init: KeyboardEventInit = {}) =>
      new KeyboardEvent("keydown", { key: type, bubbles: true, cancelable: true, ...init });
    const cell = (root: HTMLElement, row: number, col: number) =>
      root.shadowRoot.querySelectorAll<HTMLElement>(
        `.any-data-table-row[data-row-index="${row}"] > td`
      )[col];
    const editor = (root: HTMLElement, tag = "any-input-text") =>
      root.shadowRoot.querySelector<any>(`.any-data-table-cell-editing ${tag}`);
    const type = (element: HTMLElement, value: any) =>
      element.dispatchEvent(new CustomEvent("valueChange", { detail: value, bubbles: true }));

    async function mount(extra: Record<string, any> = {}) {
      const result = await render("<any-data-table></any-data-table>");
      await result.setProps({ value: people(), columns, dataKey: "id", editMode: "cell", ...extra });
      await result.waitForChanges();
      const log: string[] = [];
      const details: any[] = [];
      ["aOnEditInit", "aOnEditComplete", "aOnEditCancel"].forEach((name) =>
        result.root.addEventListener(name, (event: any) => {
          log.push(`${name} ${event.detail.field ?? ""}`.trim());
          details.push(event.detail);
        })
      );
      return { ...result, log, details };
    }

    it("edits a cell, saves it on Enter and replaces the row with an edited copy", async () => {
      const { root, waitForChanges, log, details } = await mount({ selectionMode: "multiple" });
      const original = (root as any).value[0];

      (root as any).selection = [original];
      await waitForChanges();

      expect(cell(root, 0, 1).classList.contains("any-data-table-cell-editable")).toBe(true);
      cell(root, 0, 1).click();
      await waitForChanges();
      expect(log).toEqual(["aOnEditInit name"]);
      expect(editor(root).value).toBe("Ada");
      // The click that opened the editor did not toggle the row.
      expect((root as any).selection).toEqual([original]);

      type(editor(root), "Ada Lovelace");
      await waitForChanges();
      editor(root).dispatchEvent(key("Enter"));
      await waitForChanges();

      expect(log).toEqual(["aOnEditInit name", "aOnEditComplete name"]);
      expect(details[1].changes).toEqual({ name: "Ada Lovelace" });
      const saved = (root as any).value[0];
      expect(saved).not.toBe(original);
      expect(saved).toMatchObject({ id: 1, name: "Ada Lovelace", age: 36 });
      expect(original.name).toBe("Ada");
      expect((root as any).selection).toEqual([saved]);
      expect(root.shadowRoot.querySelector(".any-data-table-cell-editing")).toBeNull();
      expect(cell(root, 0, 1).textContent).toBe("Ada Lovelace");
      expect(root.shadowRoot.querySelector(".any-data-table-announcement").textContent).toContain("saved");
    });

    it("keeps an invalid value in the editor and cancels with Escape", async () => {
      const { root, waitForChanges, log } = await mount();
      cell(root, 0, 0).click();
      await waitForChanges();
      type(editor(root), "  ");
      await waitForChanges();
      editor(root).dispatchEvent(key("Enter"));
      await waitForChanges();

      expect(log).toEqual(["aOnEditInit name"]);
      expect(editor(root).invalid).toBe(true);
      expect(editor(root).helperText).toBe("Name is required");
      expect(root.shadowRoot.querySelector(".any-data-table-announcement").textContent).toBe(
        "Name is required"
      );

      // Fixing the value clears the error while typing.
      type(editor(root), "Ada");
      await waitForChanges();
      expect(editor(root).invalid).toBe(false);

      editor(root).dispatchEvent(key("Escape"));
      await waitForChanges();
      expect(log).toEqual(["aOnEditInit name", "aOnEditCancel name"]);
      expect((root as any).value[0].name).toBe("Ada");
      expect(root.shadowRoot.querySelector(".any-data-table-cell-editing")).toBeNull();
    });

    it("runs the column validator and moves to the next editable cell with Tab", async () => {
      const { root, waitForChanges, log, details } = await mount();
      cell(root, 0, 0).click();
      await waitForChanges();
      editor(root).dispatchEvent(key("Tab"));
      await waitForChanges();
      const age = editor(root, "any-input-number");
      expect(age).not.toBeNull();
      age.dispatchEvent(new CustomEvent("aOnInput", { detail: { value: 12 }, bubbles: true }));
      await waitForChanges();
      age.dispatchEvent(key("Tab"));
      await waitForChanges();
      expect(editor(root, "any-input-number").helperText).toBe("Must be 18 or older");

      editor(root, "any-input-number").dispatchEvent(
        new CustomEvent("aOnInput", { detail: { value: 40 }, bubbles: true })
      );
      await waitForChanges();
      editor(root, "any-input-number").dispatchEvent(key("Tab"));
      await waitForChanges();
      // Team has no editor: Tab skips to City (a nested field).
      expect(root.shadowRoot.querySelector(".any-data-table-cell-editing").getAttribute("data-field")).toBe(
        "info.city"
      );
      type(editor(root), "Paris");
      await waitForChanges();
      editor(root).dispatchEvent(key("Enter"));
      await waitForChanges();
      expect(log).toEqual([
        "aOnEditInit name",
        "aOnEditComplete name",
        "aOnEditInit age",
        "aOnEditComplete age",
        "aOnEditInit info.city",
        "aOnEditComplete info.city",
      ]);
      expect(details[3].changes).toEqual({ age: 40 });
      expect((root as any).value[0]).toMatchObject({ age: 40, info: { city: "Paris" } });
      expect(people()[0].info.city).toBe("London");
    });

    it("keeps the editor open when aOnEditComplete is prevented", async () => {
      const { root, waitForChanges } = await mount();
      root.addEventListener("aOnEditComplete", (event) => event.preventDefault());
      cell(root, 1, 0).click();
      await waitForChanges();
      type(editor(root), "Grace H.");
      await waitForChanges();
      expect(await (root as any).saveEdit()).toBe(false);
      await waitForChanges();
      expect(editor(root)).not.toBeNull();
      expect((root as any).value[1].name).toBe("Grace");
      await (root as any).cancelEdit();
      await waitForChanges();
      expect(editor(root)).toBeNull();
    });

    it("edits a whole row with the row editor buttons", async () => {
      const { root, waitForChanges, log, details } = await mount({
        editMode: "row",
        columns: [...columns, { rowEditor: true }],
      });
      const button = (name: string) =>
        Array.from(root.shadowRoot.querySelectorAll<HTMLButtonElement>(".any-data-table-row-editor-button")).find(
          (item) => item.getAttribute("aria-label") === name
        );
      // Clicking a cell does not edit in row mode.
      cell(root, 0, 0).click();
      await waitForChanges();
      expect(log).toEqual([]);

      button("Edit Ada").click();
      await waitForChanges();
      expect(root.shadowRoot.querySelectorAll(".any-data-table-cell-editing")).toHaveLength(3);
      expect(root.shadowRoot.querySelector(".any-data-table-row-editing")).not.toBeNull();
      expect(button("Edit Ada")).toBeUndefined();

      type(editor(root), "Ada L.");
      editor(root, "any-input-number").dispatchEvent(
        new CustomEvent("aOnInput", { detail: { value: 37 }, bubbles: true })
      );
      await waitForChanges();
      button("Save Ada").click();
      await waitForChanges();
      expect(log).toEqual(["aOnEditInit", "aOnEditComplete"]);
      expect(details[1].changes).toEqual({ name: "Ada L.", age: 37 });
      expect((root as any).value[0]).toMatchObject({ name: "Ada L.", age: 37 });

      button("Edit Grace").click();
      await waitForChanges();
      type(editor(root), "Changed");
      await waitForChanges();
      button("Cancel editing Grace").click();
      await waitForChanges();
      expect(log).toEqual(["aOnEditInit", "aOnEditComplete", "aOnEditInit", "aOnEditCancel"]);
      expect((root as any).value[1].name).toBe("Grace");
    });

    it("blocks editing when readonly, disabled or the column is not editable for the row", async () => {
      const { root, setProps, waitForChanges, log } = await mount({
        columns: [
          { field: "name", header: "Name", editor: "text", editable: (row: any) => row.id !== 2 },
          { field: "age", header: "Age" },
        ],
        selectionMode: "multiple",
      });
      cell(root, 1, 1).click();
      await waitForChanges();
      expect(log).toEqual([]);
      expect(await (root as any).startEdit((root as any).value[1], "name")).toBe(false);

      await setProps({ readonly: true });
      await waitForChanges();
      expect(cell(root, 0, 1).classList.contains("any-data-table-cell-editable")).toBe(false);
      cell(root, 0, 1).click();
      cell(root, 0, 1).dispatchEvent(key("Enter"));
      await waitForChanges();
      expect(log).toEqual([]);
      expect(await (root as any).startEdit((root as any).value[0], "name")).toBe(false);

      // An open editor closes when the table becomes disabled.
      await setProps({ readonly: false });
      expect(await (root as any).startEdit((root as any).value[0], "name")).toBe(true);
      await waitForChanges();
      await setProps({ disabled: true });
      await waitForChanges();
      expect(root.shadowRoot.querySelector(".any-data-table-cell-editing")).toBeNull();
      expect(root.classList.contains("any-data-table-disabled")).toBe(true);
      expect(root.shadowRoot.querySelector("table").getAttribute("aria-disabled")).toBe("true");

      // Disabled: no editing, no selection from the pointer or the methods.
      const selected = (root as any).selection;
      cell(root, 0, 1).click();
      root.shadowRoot.querySelector<HTMLElement>(".any-data-table-row").click();
      await (root as any).selectAll();
      await waitForChanges();
      expect(root.shadowRoot.querySelector(".any-data-table-cell-editing")).toBeNull();
      expect((root as any).selection).toBe(selected);
      expect(await (root as any).startEdit((root as any).value[0], "name")).toBe(false);
    });
  });
  describe("virtual scrolling, export and print", () => {
    const many = (count: number) =>
      Array.from({ length: count }, (_, index) => ({ id: index + 1, name: `Row ${index + 1}` }));
    const rowsOf = (root: HTMLElement) =>
      Array.from(root.shadowRoot.querySelectorAll<HTMLElement>(".any-data-table-row"));
    const spacers = (root: HTMLElement) =>
      Array.from(root.shadowRoot.querySelectorAll<HTMLElement>(".any-data-table-virtual-spacer"));
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

    it("renders a window of rows between spacers and moves through every row", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      const ranges: any[] = [];
      root.addEventListener("virtualRangeChange", (event: CustomEvent) => ranges.push(event.detail));
      await setProps({
        columns: [{ field: "id", header: "ID" }, { field: "name", header: "Name" }],
        value: many(1000),
        dataKey: "id",
        selectionMode: "multiple",
        virtualScroll: true,
        virtualRowHeight: 30,
        paginator: true,
        rows: 5,
      });
      await waitForChanges();
      const rows = rowsOf(root);
      expect(rows).toHaveLength(30);
      expect(rows[0].getAttribute("aria-rowindex")).toBe("2");
      expect(rows[0].style.height).toBe("30px");
      expect(root.shadowRoot.querySelector("table").getAttribute("aria-rowcount")).toBe("1001");
      expect(spacers(root).map((spacer) => spacer.style.height)).toEqual([`${970 * 30}px`]);
      // Every row is reachable: the paginator is not used.
      expect(root.shadowRoot.querySelector("any-paginator")).toBeNull();
      expect(ranges.at(-1)).toEqual({ first: 0, last: 30, total: 1000 });

      rows[0].focus();
      rows[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true }));
      await waitForChanges();
      await waitForChanges();
      const last = root.shadowRoot.querySelector<HTMLElement>('.any-data-table-row[data-row-index="999"]');
      expect(last).not.toBeNull();
      expect(root.shadowRoot.activeElement).toBe(last);
      expect(spacers(root).map((spacer) => spacer.style.height)).toEqual([`${970 * 30}px`]);
      // Space selects the focused row, which was not rendered before.
      last.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
      await waitForChanges();
      expect((root as any).selection.map((row: any) => row.id)).toEqual([1000]);

      // A filter starts over at the top with the matching rows.
      await setProps({ globalFilter: "Row 99" });
      await waitForChanges();
      expect(rowsOf(root).map((row) => row.textContent)).toContain("99Row 99");
      expect(root.shadowRoot.querySelector("table").getAttribute("aria-rowcount")).toBe("12");
      expect(spacers(root)).toHaveLength(0);
    });

    it("loads lazy rows in blocks as they come into view", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      const requests: any[] = [];
      root.addEventListener("aOnLazyLoad", (event: CustomEvent) => requests.push(event.detail));
      await setProps({
        columns: [{ field: "id", header: "ID", sortable: true }, { field: "name", header: "Name" }],
        lazy: true,
        virtualScroll: true,
        virtualRowHeight: 30,
        rows: 20,
        totalRecords: 100,
      });
      await waitForChanges();
      await tick();
      expect(requests.map((request) => [request.first, request.rows])).toEqual([[0, 20]]);
      const placeholders = () =>
        root.shadowRoot.querySelectorAll(".any-data-table-row-placeholder").length;
      expect(placeholders()).toBe(30);

      await setProps({ value: many(20) });
      await waitForChanges();
      await tick();
      expect(rowsOf(root)).toHaveLength(20);
      expect(placeholders()).toBe(10);
      // The next missing block in view is requested once the previous one arrived.
      expect(requests.map((request) => request.first)).toEqual([0, 20]);
      await setProps({ value: many(40).slice(20) });
      await waitForChanges();
      expect(rowsOf(root)).toHaveLength(30);
      expect(rowsOf(root)[25].textContent).toBe("26Row 26");

      // Sorting drops the loaded blocks and starts over at the top.
      await setProps({ sortField: "id", sortOrder: -1 });
      await waitForChanges();
      await tick();
      expect(requests.at(-1)).toMatchObject({ first: 0, sortField: "id", sortOrder: -1 });
      expect(rowsOf(root)).toHaveLength(0);
      expect(placeholders()).toBe(30);
    });

    it("exports the visible columns of every filtered and sorted row as CSV", async () => {
      const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
      await setProps({
        columns: [
          { field: "id", header: "#", exportHeader: "ID" },
          { field: "name", header: "Name", filter: true },
          { field: "team", header: "Team" },
          { field: "salary", header: "Salary", exportFormatter: (value: number) => value.toFixed(2) },
          { field: "start", header: "Start" },
          { field: "tags", header: "Tags" },
          { field: "notes", header: "Notes", exportable: false },
          { field: "secret", header: "Secret" },
          { rowEditor: true },
        ],
        value: [
          { id: 1, name: "Ada", team: "Core, Infra", salary: 1, start: new Date(2020, 0, 2), tags: ["a", "b"], notes: "x", secret: 1 },
          { id: 2, name: 'Grace "G"', team: "=SUM(A1)", salary: 2.5, start: null, tags: [], notes: "y", secret: 2 },
          { id: 3, name: "Linus", team: "+381 11 123", salary: 3, start: new Date(2021, 5, 7, 9, 30), tags: [], notes: "z", secret: 3 },
        ],
        hiddenColumns: ["secret"],
        dataKey: "id",
        selectionMode: "multiple",
        paginator: true,
        rows: 1,
        sortField: "id",
        sortOrder: -1,
      });
      await waitForChanges();
      const csv = await (root as any).exportCSV({ download: false });
      expect(csv.split("\r\n")).toEqual([
        "ID,Name,Team,Salary,Start,Tags",
        "3,Linus,+381 11 123,3.00,2021-06-07 09:30,",
        '2,"Grace ""G""",\'=SUM(A1),2.50,,',
        '1,Ada,"Core, Infra",1.00,2020-01-02,a; b',
      ]);

      await setProps({ filters: { name: { value: "a", matchMode: "contains" } }, selection: [{ id: 1 }] });
      await waitForChanges();
      expect((await (root as any).exportCSV({ download: false, separator: ";" })).split("\r\n")).toEqual([
        "ID;Name;Team;Salary;Start;Tags",
        '2;"Grace ""G""";\'=SUM(A1);2.50;;',
        '1;Ada;Core, Infra;1.00;2020-01-02;"a; b"',
      ]);
      expect(await (root as any).exportCSV({ download: false, selectionOnly: true })).toBe(
        'ID,Name,Team,Salary,Start,Tags\r\n1,Ada,"Core, Infra",1.00,2020-01-02,a; b'
      );

      // Saves the file with a byte order mark.
      const created: Blob[] = [];
      const saved: string[] = [];
      const originalCreate = URL.createObjectURL;
      const originalRevoke = URL.revokeObjectURL;
      const originalClick = HTMLAnchorElement.prototype.click;
      URL.createObjectURL = (blob: Blob) => {
        created.push(blob);
        return "blob:csv";
      };
      URL.revokeObjectURL = () => undefined;
      HTMLAnchorElement.prototype.click = function () {
        saved.push(this.download);
      };
      try {
        await setProps({ exportFilename: "people" });
        await (root as any).exportCSV();
        await (root as any).exportCSV({ filename: "picked.csv", selectionOnly: true });
      } finally {
        URL.createObjectURL = originalCreate;
        URL.revokeObjectURL = originalRevoke;
        HTMLAnchorElement.prototype.click = originalClick;
      }
      expect(saved).toEqual(["people.csv", "picked.csv"]);
      expect(created[0].type).toBe("text/csv;charset=utf-8");
    });

    it("prints every filtered row on its own and restores the page afterwards", async () => {
      const { root, setProps, waitForChanges } = await render(
        "<div><h1 id='title'>Title</h1><section><any-data-table></any-data-table><p id='after'>After</p></section></div>"
      );
      const table = root.querySelector("any-data-table") as any;
      table.columns = [{ field: "name", header: "Name" }];
      table.value = many(7);
      table.paginator = true;
      table.rows = 2;
      await waitForChanges();
      expect(rowsOf(table)).toHaveLength(2);
      const seen: any[] = [];
      const originalPrint = window.print;
      window.print = () =>
        seen.push({
          rows: rowsOf(table).length,
          paginator: !!table.shadowRoot.querySelector("any-paginator"),
          hidden: Array.from(document.querySelectorAll("[data-any-print-hidden]")).map((el) => el.id),
          printing: table.hasAttribute("data-any-printing"),
          style: !!document.getElementById("any-data-table-print-style"),
        });
      try {
        await table.print();
      } finally {
        window.print = originalPrint;
      }
      expect(seen).toEqual([
        { rows: 7, paginator: false, hidden: expect.arrayContaining(["title", "after"]), printing: true, style: true },
      ]);
      window.dispatchEvent(new CustomEvent("afterprint"));
      await waitForChanges();
      expect(rowsOf(table)).toHaveLength(2);
      expect(document.querySelectorAll("[data-any-print-hidden], [data-any-print-path], [data-any-printing]")).toHaveLength(0);
      void setProps;
    });
  });
});
