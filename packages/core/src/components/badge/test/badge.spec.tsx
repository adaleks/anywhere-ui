import { describe, it, expect, render } from "@stencil/vitest";
import "../badge";

describe("any-badge", () => {
  it("renders", async () => {
    const { root } = await render("<any-badge></any-badge>");

    expect(root.tagName.toLowerCase()).toBe("any-badge");
    expect(root).toHaveShadowRoot();
  });

  it("applies pass through props and the unstyled class", async () => {
    const { root, setProps } = await render("<any-badge></any-badge>");
    await setProps({
      value: "3",
      unstyled: true,
      pt: { root: { class: "pt-root", "data-pt": "root" } },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(root.classList.contains("pt-root")).toBe(true);
    expect(root.getAttribute("data-pt")).toBe("root");
    expect(root.getAttribute("part")).toContain("root");
  });
});
