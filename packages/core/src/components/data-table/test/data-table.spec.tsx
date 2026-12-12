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
      .querySelector("any-checkbox")
      .shadowRoot.querySelector<HTMLInputElement>("input")
      .click();
    await waitForChanges();

    expect(events.at(-1).selection.map((row: any) => row.name)).toEqual(["Ada"]);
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
