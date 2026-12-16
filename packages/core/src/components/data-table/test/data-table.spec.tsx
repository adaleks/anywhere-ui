import { describe, it, expect, render } from "@stencil/vitest";
import "../data-table";
import "../../paginator/paginator";
import "../../input-text/input-text";
import "../../checkbox/checkbox";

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
    expect(root.shadowRoot.textContent).toContain("Loading");

    await setProps({ loading: false, value: [] });
    await waitForChanges();
    expect(root.shadowRoot.textContent).toContain("No records found.");
  });
});
