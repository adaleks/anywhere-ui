import { describe, it, expect, render } from "@stencil/vitest";
import "../radio-group";

describe("any-radio-group", () => {
  it("renders", async () => {
    const { root } = await render("<any-radio-group></any-radio-group>");

    expect(root.tagName.toLowerCase()).toBe("any-radio-group");
  });

  it("applies pass through props and the unstyled class", async () => {
    const { root, setProps } = await render(
      "<any-radio-group></any-radio-group>"
    );
    await setProps({
      unstyled: true,
      pt: { root: { class: "pt-root", "data-pt": "root" } },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(root.classList.contains("pt-root")).toBe(true);
    expect(root.getAttribute("data-pt")).toBe("root");
    expect(root.getAttribute("part")).toContain("root");
  });
});
