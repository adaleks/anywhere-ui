import { describe, it, expect, render } from "@stencil/vitest";
import "../chip";

const key = (target: Element, key: string) =>
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

describe("any-chip", () => {
  it("renders a label without a remove button by default", async () => {
    const { root, setProps, waitForChanges } = await render("<any-chip></any-chip>");
    await setProps({ label: "Angular" });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-chip-label").textContent).toBe("Angular");
    expect(root.shadowRoot.querySelector(".any-chip-remove-icon")).toBeNull();
  });

  it("renders an image instead of the icon", async () => {
    const { root, setProps, waitForChanges } = await render("<any-chip></any-chip>");
    await setProps({ label: "Ada", image: "ada.png", imageAlt: "Ada", icon: "fa-solid:user" });
    await waitForChanges();
    const img = root.shadowRoot.querySelector<HTMLImageElement>("img");
    expect(img.getAttribute("src")).toBe("ada.png");
    expect(img.alt).toBe("Ada");
    expect(root.shadowRoot.querySelector(".any-chip-icon")).toBeNull();
  });

  it("removes with a click and the keyboard and hides itself", async () => {
    const { root, setProps, waitForChanges } = await render("<any-chip></any-chip>");
    await setProps({ label: "Vue", removable: true });
    await waitForChanges();
    const removed: any[] = [];
    root.addEventListener("aOnRemove", (event: CustomEvent) => removed.push(event.detail.label));
    const button = root.shadowRoot.querySelector<HTMLElement>(".any-chip-remove-icon");
    expect(button.getAttribute("role")).toBe("button");
    expect(button.getAttribute("tabindex")).toBe("0");
    expect(button.getAttribute("aria-label")).toBe("Remove Vue");

    key(button, "a");
    await waitForChanges();
    expect(removed).toEqual([]);
    key(button, "Delete");
    await waitForChanges();
    expect(removed).toEqual(["Vue"]);
    expect(root.hasAttribute("hidden")).toBe(true);
  });

  it("stays visible when the remove event is cancelled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-chip></any-chip>");
    await setProps({ label: "React", removable: true, removeAriaLabel: "Clear React" });
    await waitForChanges();
    root.addEventListener("aOnRemove", (event: CustomEvent) => event.preventDefault());
    const button = root.shadowRoot.querySelector<HTMLElement>(".any-chip-remove-icon");
    expect(button.getAttribute("aria-label")).toBe("Clear React");
    for (const name of ["Enter", " ", "Backspace"]) key(button, name);
    button.click();
    await waitForChanges();
    expect(root.hasAttribute("hidden")).toBe(false);
  });

  it("cannot be removed when disabled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-chip></any-chip>");
    await setProps({ label: "Svelte", removable: true, disabled: true });
    await waitForChanges();
    const removed: any[] = [];
    root.addEventListener("aOnRemove", (event: CustomEvent) => removed.push(event.detail.label));
    const button = root.shadowRoot.querySelector<HTMLElement>(".any-chip-remove-icon");
    expect(button.getAttribute("tabindex")).toBe("-1");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(root.shadowRoot.querySelector(".any-chip").getAttribute("aria-disabled")).toBe("true");
    button.click();
    key(button, "Delete");
    await waitForChanges();
    expect(removed).toEqual([]);
    expect(root.hasAttribute("hidden")).toBe(false);
  });

  it("applies pass through options", async () => {
    const { root, setProps, waitForChanges } = await render("<any-chip></any-chip>");
    await setProps({
      label: "PT",
      icon: "fa-solid:star",
      removable: true,
      pt: { root: { class: "pt-root" }, label: { class: "pt-label" }, removeIcon: { class: "pt-remove" } },
    });
    await waitForChanges();
    expect(root.shadowRoot.querySelector('[part~="root"]').classList.contains("pt-root")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="label"]').classList.contains("pt-label")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="removeIcon"]').classList.contains("pt-remove")).toBe(true);
  });
});
