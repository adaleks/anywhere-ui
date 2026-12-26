import { describe, it, expect, render } from "@stencil/vitest";
import "../slider";
import { formValue, recordFormValues } from "../../../utils/test/form";

recordFormValues();

const handles = (root: HTMLElement) =>
  Array.from(root.shadowRoot.querySelectorAll<HTMLElement>("[role='slider']"));
const key = (target: HTMLElement, key: string) =>
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

describe("any-slider", () => {
  it("renders one handle with slider semantics", async () => {
    const { root, setProps, waitForChanges } = await render("<any-slider></any-slider>");
    await setProps({ value: 30, ariaLabel: "Volume", name: "volume" });
    await waitForChanges();
    const [handle] = handles(root);
    expect(handles(root)).toHaveLength(1);
    expect(handle.getAttribute("aria-valuemin")).toBe("0");
    expect(handle.getAttribute("aria-valuemax")).toBe("100");
    expect(handle.getAttribute("aria-valuenow")).toBe("30");
    expect(handle.getAttribute("aria-label")).toBe("Volume");
    expect(handle.getAttribute("aria-orientation")).toBe("horizontal");
    expect(handle.style.left).toBe("30%");
    expect(root.shadowRoot.querySelector<HTMLElement>(".any-slider-range").style.width).toBe("30%");
    expect(formValue(root, "volume")).toBe("30");
    expect(root.querySelector("input")).toBeNull();
  });

  it("changes the value with the keyboard and emits valueChange and aOnSlideEnd", async () => {
    const { root, setProps, waitForChanges } = await render("<any-slider></any-slider>");
    await setProps({ value: 50, step: 5 });
    await waitForChanges();
    const changes: any[] = [];
    const ends: any[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail.value));
    root.addEventListener("aOnSlideEnd", (event: CustomEvent) => ends.push(event.detail.value));
    const [handle] = handles(root);

    key(handle, "ArrowRight");
    key(handle, "ArrowUp");
    key(handle, "ArrowLeft");
    key(handle, "PageUp");
    key(handle, "PageDown");
    key(handle, "End");
    key(handle, "End");
    key(handle, "Home");
    await waitForChanges();
    expect(changes).toEqual([55, 60, 55, 65, 55, 100, 0]);
    expect(ends).toEqual(changes);
    expect(root.value).toBe(0);
  });

  it("snaps to decimal steps and clamps to the bounds", async () => {
    const { root, setProps, waitForChanges } = await render("<any-slider></any-slider>");
    await setProps({ min: 0, max: 1, step: 0.1, value: 0.3 });
    await waitForChanges();
    const [handle] = handles(root);
    key(handle, "ArrowRight");
    await waitForChanges();
    // 0.3 + 0.1 must not become 0.40000000000000002.
    expect(root.value).toBe(0.4);
    await setProps({ value: 7 });
    await waitForChanges();
    expect(handle.getAttribute("aria-valuenow")).toBe("1");
  });

  it("keeps range handles apart", async () => {
    const { root, setProps, waitForChanges } = await render("<any-slider></any-slider>");
    await setProps({ range: true, value: [20, 30], step: 10, ariaLabel: "Price" });
    await waitForChanges();
    const [start, end] = handles(root);
    expect(start.getAttribute("aria-label")).toBe("Price start");
    expect(end.getAttribute("aria-label")).toBe("Price end");
    expect(start.getAttribute("aria-valuemax")).toBe("30");
    expect(end.getAttribute("aria-valuemin")).toBe("20");

    key(start, "ArrowRight");
    key(start, "ArrowRight");
    await waitForChanges();
    expect(root.value).toEqual([30, 30]);
    key(end, "ArrowLeft");
    await waitForChanges();
    expect(root.value).toEqual([30, 30]);
    key(end, "End");
    await waitForChanges();
    expect(root.value).toEqual([30, 100]);
    expect(formValue(root, root.name)).toBe("30,100");
    const range = root.shadowRoot.querySelector<HTMLElement>(".any-slider-range");
    expect(range.style.left).toBe("30%");
    expect(range.style.width).toBe("70%");
  });

  it("blocks changes when disabled or readonly", async () => {
    const { root, setProps, waitForChanges } = await render("<any-slider></any-slider>");
    await setProps({ value: 40, disabled: true });
    await waitForChanges();
    const changes: any[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail.value));
    const [handle] = handles(root);
    expect(handle.getAttribute("tabindex")).toBe("-1");
    expect(handle.getAttribute("aria-disabled")).toBe("true");
    // a disabled control is left out of the form data
    expect(formValue(root, root.name)).toBeNull();
    key(handle, "ArrowRight");
    root.shadowRoot
      .querySelector(".any-slider-track")
      .dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 50 }));
    await root.setFocus();
    await waitForChanges();
    expect(root.shadowRoot.activeElement).toBeNull();

    await setProps({ disabled: false, readonly: true });
    await waitForChanges();
    expect(handle.getAttribute("tabindex")).toBe("0");
    key(handle, "ArrowRight");
    await waitForChanges();
    expect(root.value).toBe(40);
    expect(changes).toHaveLength(0);
  });

  it("formats the value, shows tooltips and ticks", async () => {
    const { root, setProps, waitForChanges } = await render("<any-slider></any-slider>");
    await setProps({
      value: 20,
      step: 10,
      tooltip: "always",
      showTicks: true,
      valueFormat: (value: number) => `${value} %`,
    });
    await waitForChanges();
    const [handle] = handles(root);
    expect(handle.getAttribute("aria-valuetext")).toBe("20 %");
    expect(root.shadowRoot.querySelector(".any-slider-tooltip").textContent).toBe("20 %");
    expect(root.shadowRoot.querySelectorAll(".any-slider-tick")).toHaveLength(11);
    expect(root.shadowRoot.querySelectorAll(".any-slider-tick-active")).toHaveLength(3);

    await setProps({ tooltip: "active" });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-slider-tooltip")).toBeNull();
  });

  it("supports the vertical orientation", async () => {
    const { root, setProps, waitForChanges } = await render("<any-slider></any-slider>");
    await setProps({ orientation: "vertical", value: 25 });
    await waitForChanges();
    const [handle] = handles(root);
    expect(handle.getAttribute("aria-orientation")).toBe("vertical");
    expect(handle.style.bottom).toBe("25%");
    expect(root.shadowRoot.querySelector(".any-slider-vertical")).not.toBeNull();
  });

  it("wires validation and helper text", async () => {
    const { root, setProps, waitForChanges } = await render("<any-slider></any-slider>");
    await setProps({ invalid: true, required: true, helperText: "Pick a budget", inputId: "budget" });
    await waitForChanges();
    const [handle] = handles(root);
    expect(handle.id).toBe("budget");
    expect(handle.getAttribute("aria-invalid")).toBe("true");
    expect(handle.getAttribute("aria-required")).toBe("true");
    expect(handle.getAttribute("aria-describedby")).toBe("budget-helper");
    expect(root.shadowRoot.querySelector("#budget-helper").classList.contains("any-invalid-helper")).toBe(true);
  });
});
