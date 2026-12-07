import { describe, it, expect, render } from "@stencil/vitest";
import "../input-switch";

describe("any-input-switch", () => {
  it("renders", async () => {
    const { root } = await render("<any-input-switch></any-input-switch>");

    expect(root.tagName.toLowerCase()).toBe("any-input-switch");
    expect(root).toHaveShadowRoot();
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-input-switch></any-input-switch>"
    );
    await setProps({
      pt: {
        root: { class: "pt-root" },
        slider: { class: "pt-slider" },
      },
    });

    expect(
      root.shadowRoot.querySelector('[part~="root"]').classList.contains(
        "pt-root"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="slider"]').classList.contains(
        "pt-slider"
      )
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-input-switch></any-input-switch>"
    );
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
