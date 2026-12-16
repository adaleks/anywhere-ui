import { describe, it, expect, render } from "@stencil/vitest";
import "../tag";

describe("any-tag", () => {
  it("renders the value with the primary severity by default", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tag></any-tag>");
    await setProps({ value: "New" });
    await waitForChanges();
    const tag = root.shadowRoot.querySelector('[part~="root"]');
    expect(tag.classList.contains("any-tag-primary")).toBe(true);
    expect(root.shadowRoot.querySelector(".any-tag-label").textContent).toBe("New");
    expect(root.getAttribute("severity")).toBe("primary");
    expect(root.shadowRoot.querySelector(".any-tag-icon")).toBeNull();
  });

  it("applies severity, rounded and icon", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tag></any-tag>");
    await setProps({ value: "Paid", severity: "success", rounded: true, icon: "fa-solid:check" });
    await waitForChanges();
    const tag = root.shadowRoot.querySelector(".any-tag");
    expect(tag.classList.contains("any-tag-success")).toBe(true);
    expect(tag.classList.contains("any-tag-rounded")).toBe(true);
    expect(root.getAttribute("severity")).toBe("success");
    const icon = root.shadowRoot.querySelector(".any-tag-icon");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
  });

  it("shows slotted content instead of the value", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tag><b>Custom</b></any-tag>");
    await setProps({ value: "Ignored" });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-tag-label slot")).not.toBeNull();
    expect(root.shadowRoot.querySelector(".any-tag-label").textContent).not.toContain("Ignored");
  });

  it("applies pass through options", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tag></any-tag>");
    await setProps({
      value: "PT",
      icon: "fa-solid:star",
      pt: { root: { class: "pt-root" }, icon: { class: "pt-icon" }, label: { class: "pt-label" } },
    });
    await waitForChanges();
    expect(root.shadowRoot.querySelector('[part~="root"]').classList.contains("pt-root")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="icon"]').classList.contains("pt-icon")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="label"]').classList.contains("pt-label")).toBe(true);
  });
});
