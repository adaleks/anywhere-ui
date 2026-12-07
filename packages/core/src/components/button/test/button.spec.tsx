import { describe, it, expect, render } from "@stencil/vitest";
import "../button";

describe("any-button", () => {
  it("renders", async () => {
    const { root } = await render("<any-button></any-button>");

    expect(root.tagName.toLowerCase()).toBe("any-button");
    expect(root).toHaveShadowRoot();
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render("<any-button></any-button>");
    await setProps({
      label: "Go",
      icon: "fa-solid:check",
      pt: {
        root: { class: "pt-root" },
        label: { class: "pt-label" },
        icon: { class: "pt-icon" },
      },
    });

    const button = root.shadowRoot.querySelector(
      '[part~="root"]'
    ) as HTMLElement;
    const label = root.shadowRoot.querySelector(
      '[part~="label"]'
    ) as HTMLElement;
    const icon = root.shadowRoot.querySelector(
      '[part~="icon"]'
    ) as HTMLElement;

    expect(button.classList.contains("pt-root")).toBe(true);
    expect(label.classList.contains("pt-label")).toBe(true);
    expect(icon.classList.contains("pt-icon")).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render("<any-button></any-button>");
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
