import { describe, it, expect, render } from "@stencil/vitest";
import "../fieldset";

const part = (root: HTMLElement, name: string) => root.shadowRoot.querySelector(`[part~="${name}"]`) as HTMLElement;

describe("any-fieldset", () => {
  it("is a native fieldset with the legend prop, and hides an empty legend", async () => {
    const { root, setProps, waitForChanges } = await render("<any-fieldset></any-fieldset>");
    expect(part(root, "root").tagName).toBe("FIELDSET");
    expect(part(root, "legend").tagName).toBe("LEGEND");
    expect(part(root, "legend").hidden).toBe(true);
    expect(part(root, "toggleButton")).toBeNull();

    await setProps({ legend: "Shipping address" });
    await waitForChanges();
    expect(part(root, "legend").hidden).toBe(false);
    expect(part(root, "legendLabel").textContent).toBe("Shipping address");
  });

  it("turns the legend into a toggle button with aria-expanded and aria-controls", async () => {
    const { root, setProps, waitForChanges } = await render("<any-fieldset></any-fieldset>");
    await setProps({ legend: "Shipping address", toggleable: true });
    await waitForChanges();
    const changes: boolean[] = [];
    root.addEventListener("collapsedChange", (event: CustomEvent<boolean>) => changes.push(event.detail));
    const button = part(root, "toggleButton") as HTMLButtonElement;
    const wrapper = root.shadowRoot.querySelector(".any-fieldset-content-wrapper") as HTMLElement;
    expect(button.parentElement.tagName).toBe("LEGEND");
    expect(button.contains(part(root, "legendLabel"))).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(wrapper.id);

    button.click();
    await waitForChanges();
    expect(root.collapsed).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(wrapper.hasAttribute("inert")).toBe(true);

    await root.toggle();
    await waitForChanges();
    expect(root.collapsed).toBe(false);
    expect(wrapper.hasAttribute("inert")).toBe(false);
    expect(changes).toEqual([true, false]);

    // toggle() does nothing on a fieldset that is not toggleable
    await setProps({ toggleable: false });
    await waitForChanges();
    await root.toggle();
    expect(changes).toEqual([true, false]);
    expect(part(root, "toggleButton")).toBeNull();
  });

  it("has Pass Through on every section and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-fieldset></any-fieldset>");
    const names = ["root", "legend", "toggleButton", "toggleIcon", "legendLabel", "content"];
    await setProps({
      legend: "Legend",
      toggleable: true,
      styleClass: "extra",
      pt: Object.fromEntries(names.map((name) => [name, { class: `pt-${name}` }])),
      unstyled: true,
    });
    await waitForChanges();
    for (const name of names) expect(part(root, name).classList.contains(`pt-${name}`)).toBe(true);
    expect(part(root, "root").classList.contains("extra")).toBe(true);
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
