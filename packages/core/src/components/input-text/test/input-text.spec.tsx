import { describe, it, expect, render } from "@stencil/vitest";
import "../input-text";

describe("any-input-text", () => {
  it("renders", async () => {
    const { root } = await render("<any-input-text></any-input-text>");

    expect(root.tagName.toLowerCase()).toBe("any-input-text");
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-input-text></any-input-text>"
    );
    await setProps({
      label: "Name",
      pt: {
        root: { class: "pt-root" },
        wrapper: { class: "pt-wrapper" },
        label: { class: "pt-label" },
        input: { class: "pt-input" },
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
      root.querySelector('[part~="input"]').classList.contains("pt-input")
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render("<any-input-text></any-input-text>");
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
