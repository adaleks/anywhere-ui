import { describe, it, expect, render } from "@stencil/vitest";
import "../tab-view";

describe("any-tab-view", () => {
  it("renders", async () => {
    const { root } = await render("<any-tab-view></any-tab-view>");

    expect(root.tagName.toLowerCase()).toBe("any-tab-view");
    expect(root).toHaveShadowRoot();
  });

  it("applies root pass through props and the unstyled class", async () => {
    const { root, setProps } = await render("<any-tab-view></any-tab-view>");
    await setProps({
      unstyled: true,
      pt: { root: { class: "pt-root" } },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    const rootElement = root.shadowRoot.querySelector(
      '[part~="root"]'
    ) as HTMLElement;
    expect(rootElement.classList.contains("pt-root")).toBe(true);
    expect(rootElement.getAttribute("part")).toContain("root");
  });
});
