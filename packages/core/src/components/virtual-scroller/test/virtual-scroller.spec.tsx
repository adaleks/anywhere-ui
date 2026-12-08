import { describe, it, expect, render } from "@stencil/vitest";
import "../virtual-scroller";

describe("any-virtual-scroller", () => {
  it("renders", async () => {
    const { root } = await render("<any-virtual-scroller></any-virtual-scroller>");

    expect(root.tagName.toLowerCase()).toBe("any-virtual-scroller");
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-virtual-scroller></any-virtual-scroller>"
    );
    await setProps({
      pt: {
        root: { class: "pt-root" },
        scroller: { class: "pt-scroller" },
        content: { class: "pt-content" },
      },
    });

    expect(
      root.querySelector('[part~="root"]').classList.contains("pt-root")
    ).toBe(true);
    expect(
      root.querySelector('[part~="scroller"]').classList.contains(
        "pt-scroller"
      )
    ).toBe(true);
    expect(
      root.querySelector('[part~="content"]').classList.contains("pt-content")
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-virtual-scroller></any-virtual-scroller>"
    );
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
