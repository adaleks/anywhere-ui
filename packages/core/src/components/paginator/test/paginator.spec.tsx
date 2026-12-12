import { describe, it, expect, render } from "@stencil/vitest";
import "../paginator";

describe("any-paginator", () => {
  it("renders pages and emits page changes", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-paginator></any-paginator>"
    );
    await setProps({ totalRecords: 25, rows: 10 });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("pageChange", (event: any) => events.push(event.detail));

    const active = root.shadowRoot.querySelector(".any-paginator-page-active");
    expect(active.textContent.trim()).toBe("1");
    expect(
      root.shadowRoot.querySelectorAll(".any-paginator-page").length
    ).toBe(3);

    root.shadowRoot
      .querySelector<HTMLButtonElement>(".any-paginator-next")
      .click();
    await waitForChanges();

    expect(
      root.shadowRoot.querySelector(".any-paginator-page-active").textContent.trim()
    ).toBe("2");
    expect(events.at(-1)).toEqual({
      page: 2,
      first: 10,
      rows: 10,
      pageCount: 3,
    });
  });

  it("resets to the first page when rows per page changes", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-paginator></any-paginator>"
    );
    await setProps({ totalRecords: 100, rows: 10, page: 5 });
    await waitForChanges();

    const select = root.shadowRoot.querySelector<HTMLSelectElement>(
      ".any-paginator-rows-select"
    );
    select.value = "20";
    const change = select.ownerDocument.createEvent("Event");
    change.initEvent("change", true, true);
    select.dispatchEvent(change);
    await waitForChanges();

    expect(
      root.shadowRoot.querySelector(".any-paginator-page-active").textContent.trim()
    ).toBe("1");
    expect(root.shadowRoot.querySelectorAll(".any-paginator-page").length).toBe(5);
  });

  it("renders the report and supports unstyled mode", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-paginator></any-paginator>"
    );
    await setProps({
      totalRecords: 42,
      rows: 10,
      page: 2,
      showCurrentPageReport: true,
      unstyled: true,
    });
    await waitForChanges();

    expect(root.shadowRoot.querySelector(".any-paginator-report").textContent).toBe(
      "11 to 20 of 42"
    );
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
