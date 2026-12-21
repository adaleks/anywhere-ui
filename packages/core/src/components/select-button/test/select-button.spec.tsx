import { describe, it, expect, render } from "@stencil/vitest";
import "../select-button";
import "../../toggle-button/toggle-button";
import { formValue, recordFormValues } from "../../../utils/test/form";

recordFormValues();

const OPTIONS = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month", disabled: true },
];

const buttons = (root: HTMLElement) =>
  Array.from(root.shadowRoot.querySelectorAll<any>("any-toggle-button"));
const clickOption = (root: HTMLElement, index: number) =>
  buttons(root)[index].shadowRoot.querySelector("button").click();

describe("any-select-button", () => {
  it("renders one toggle button per option with a single tab stop", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-select-button></any-select-button>"
    );
    await setProps({ options: OPTIONS, value: "week", ariaLabel: "Period" });
    await waitForChanges();
    const group = root.shadowRoot.querySelector("[role='group']");
    expect(group.getAttribute("aria-label")).toBe("Period");
    const items = buttons(root);
    expect(items.map((item) => item.checkedLabel)).toEqual(["Day", "Week", "Month"]);
    expect(items.map((item) => item.checked)).toEqual([false, true, false]);
    expect(items.map((item) => item.anyTabIndex)).toEqual([-1, 0, -1]);
    expect(items[2].disabled).toBe(true);
    expect(formValue(root, root.name)).toBe("week");
    // the value reaches the form through ElementInternals, not a light DOM input
    expect(root.querySelector("input")).toBeNull();
  });

  it("selects a single value and clears it only with allowEmpty", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-select-button></any-select-button>"
    );
    await setProps({ options: OPTIONS });
    await waitForChanges();
    const changes: any[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail));

    clickOption(root, 0);
    await waitForChanges();
    expect(root.value).toBe("day");
    expect(changes).toHaveLength(1);
    expect(changes[0].value).toBe("day");
    expect(changes[0].option).toEqual(OPTIONS[0]);

    clickOption(root, 1);
    await waitForChanges();
    expect(root.value).toBe("week");
    expect(buttons(root).map((item) => item.checked)).toEqual([false, true, false]);

    clickOption(root, 1);
    await waitForChanges();
    expect(root.value).toBeNull();

    await setProps({ allowEmpty: false, value: "day" });
    await waitForChanges();
    clickOption(root, 0);
    await waitForChanges();
    expect(root.value).toBe("day");
    // The pressed state is restored on the button that refused to turn off.
    expect(buttons(root)[0].checked).toBe(true);
    expect(changes).toHaveLength(3);
  });

  it("only emits the group's valueChange", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-select-button></any-select-button>"
    );
    await setProps({ options: OPTIONS });
    await waitForChanges();
    const details: any[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => details.push(event.detail));
    clickOption(root, 0);
    await waitForChanges();
    expect(details).toHaveLength(1);
    expect("checked" in details[0]).toBe(false);
  });

  it("toggles several values with multiple", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-select-button></any-select-button>"
    );
    await setProps({ options: ["Bold", "Italic", "Underline"], multiple: true, value: ["Italic"] });
    await waitForChanges();
    clickOption(root, 0);
    await waitForChanges();
    expect(root.value).toEqual(["Italic", "Bold"]);
    clickOption(root, 1);
    await waitForChanges();
    expect(root.value).toEqual(["Bold"]);
    expect(formValue(root, root.name)).toBe("Bold");

    await setProps({ allowEmpty: false });
    clickOption(root, 0);
    await waitForChanges();
    expect(root.value).toEqual(["Bold"]);
    expect(buttons(root)[0].checked).toBe(true);
  });

  it("blocks every change when disabled or readonly", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-select-button></any-select-button>"
    );
    await setProps({ options: OPTIONS, value: "day", disabled: true });
    await waitForChanges();
    const changes: any[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail));
    expect(buttons(root).every((item) => item.disabled)).toBe(true);
    clickOption(root, 1);
    await root.setFocus();
    await waitForChanges();
    expect(root.value).toBe("day");
    expect(root.shadowRoot.activeElement).toBeNull();

    await setProps({ disabled: false, readonly: true });
    await waitForChanges();
    clickOption(root, 1);
    await waitForChanges();
    expect(root.value).toBe("day");
    expect(changes).toHaveLength(0);
  });

  it("wires validation and helper text", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-select-button></any-select-button>"
    );
    await setProps({ options: OPTIONS, invalid: true, helperText: "Pick a period", inputId: "period" });
    await waitForChanges();
    const group = root.shadowRoot.querySelector("[role='group']");
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(group.getAttribute("aria-describedby")).toBe("period-helper");
    expect(root.shadowRoot.querySelector("#period-helper").classList.contains("any-invalid-helper")).toBe(true);
  });

  it("renders the item template for each option", async () => {
    const { root, setProps, waitForChanges } = await render(
      `<any-select-button><span slot="item"><b>#=item.label#</b></span></any-select-button>`
    );
    await setProps({ options: OPTIONS });
    await waitForChanges();
    const items = buttons(root).map((item) => item.querySelector(".any-selectbutton-item b")?.textContent);
    expect(items).toEqual(["Day", "Week", "Month"]);
  });

  it("renders nothing for empty options", async () => {
    const { root, waitForChanges } = await render("<any-select-button></any-select-button>");
    await waitForChanges();
    expect(buttons(root)).toHaveLength(0);
    await root.setFocus();
  });
});
