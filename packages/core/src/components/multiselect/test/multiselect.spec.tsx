import { describe, it, expect, render } from "@stencil/vitest";
import "../multiselect";

describe("any-multiselect", () => {
  it("renders", async () => {
    const { root } = await render("<any-multiselect></any-multiselect>");

    expect(root.tagName.toLowerCase()).toBe("any-multiselect");
    expect(root).toHaveShadowRoot();
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-multiselect></any-multiselect>"
    );
    await setProps({
      pt: {
        root: { class: "pt-root" },
        label: { class: "pt-label" },
        trigger: { class: "pt-trigger" },
        panel: { class: "pt-panel" },
      },
    });

    expect(
      root.shadowRoot.querySelector('[part~="root"]').classList.contains(
        "pt-root"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="label"]').classList.contains(
        "pt-label"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="trigger"]').classList.contains(
        "pt-trigger"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="panel"]').classList.contains(
        "pt-panel"
      )
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-multiselect></any-multiselect>"
    );
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
