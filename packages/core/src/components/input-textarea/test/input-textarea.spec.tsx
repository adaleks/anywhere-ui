import { describe, it, expect, render } from "@stencil/vitest";
import "../input-textarea";

describe("any-input-textarea", () => {
  it("renders", async () => {
    const { root } = await render("<any-input-textarea></any-input-textarea>");

    expect(root.tagName.toLowerCase()).toBe("any-input-textarea");
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-input-textarea></any-input-textarea>"
    );
    await setProps({
      label: "Bio",
      pt: {
        root: { class: "pt-root" },
        wrapper: { class: "pt-wrapper" },
        label: { class: "pt-label" },
        textarea: { class: "pt-textarea" },
      },
    });

    expect(
      root.querySelector('[part~="root"]').classList.contains("pt-root")
    ).toBe(true);
    expect(
      root.querySelector('[part~="wrapper"]').classList.contains("pt-wrapper")
    ).toBe(true);
    expect(
      root.querySelector('[part~="label"]').classList.contains("pt-label")
    ).toBe(true);
    expect(
      root.querySelector('[part~="textarea"]').classList.contains("pt-textarea")
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-input-textarea></any-input-textarea>"
    );
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
