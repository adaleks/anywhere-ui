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

  it("renders a dot without text when dot is set", async () => {
    const { root, setProps } = await render("<any-badge></any-badge>");
    await setProps({ value: "12", dot: true });
    const badge = root.shadowRoot.querySelector(".any-badge");

    expect(badge.classList.contains("any-badge-dot")).toBe(true);
    expect(badge.textContent).toBe("");
    expect(badge.getAttribute("aria-label")).toBe("12");

    await setProps({ dot: false });
    expect(badge.classList.contains("any-badge-dot")).toBe(false);
    expect(badge.textContent).toBe("12");
  });
});
