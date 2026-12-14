import { describe, it, expect, render } from "@stencil/vitest";
import "../date-picker";

const dayButton = (root: any, day: number) =>
  Array.from(root.shadowRoot.querySelectorAll(".any-date-picker-day")).find(
    (button: any) => button.textContent.trim() === String(day)
  ) as HTMLButtonElement;

describe("any-date-picker", () => {
  it("opens, selects a day and emits the value", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({ value: new Date(2024, 5, 10) });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("valueChange", (event: any) => events.push(event.detail));

    root.shadowRoot
      .querySelector<HTMLInputElement>(".any-date-picker-input")
      .click();
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-date-picker-panel")).not.toBeNull();

    dayButton(root, 15).click();
    await waitForChanges();

    expect(events.at(-1).getDate()).toBe(15);
    expect(root.shadowRoot.querySelector(".any-date-picker-input").getAttribute("aria-expanded")).toBe("false");
  });

  it("selects a range", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({
      value: new Date(2024, 5, 10),
      selectionMode: "range",
    });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("valueChange", (event: any) => events.push(event.detail));

    root.shadowRoot
      .querySelector<HTMLInputElement>(".any-date-picker-input")
      .click();
    await waitForChanges();

    dayButton(root, 12).click();
    await waitForChanges();
    dayButton(root, 18).click();
    await waitForChanges();

    const range = events.at(-1);
    expect(range[0].getDate()).toBe(12);
    expect(range[1].getDate()).toBe(18);
  });

  it("disables dates outside min/max and clears the value", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({
      value: new Date(2024, 5, 10),
      minDate: new Date(2024, 5, 12),
      maxDate: new Date(2024, 5, 20),
    });
    await waitForChanges();

    root.shadowRoot
      .querySelector<HTMLInputElement>(".any-date-picker-input")
      .click();
    await waitForChanges();
    expect(dayButton(root, 10).disabled).toBe(true);
    expect(dayButton(root, 12).disabled).toBe(false);

    root.shadowRoot
      .querySelector<HTMLButtonElement>(".any-date-picker-footer .any-date-picker-action:last-child")
      .click();
    await waitForChanges();
    expect(root.shadowRoot.querySelector<HTMLInputElement>(".any-date-picker-input").value).toBe("");
  });


  it("does not open or select while disabled", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({ disabled: true, value: new Date(2024, 5, 10) });
    await waitForChanges();
    root.shadowRoot.querySelector<HTMLInputElement>(".any-date-picker-input").click();
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-date-picker-input").getAttribute("aria-expanded")).toBe("false");
  });
});
