import { describe, it, expect, render } from "@stencil/vitest";
import "../ripple-effect";

describe("any-ripple-effect", () => {
  it("renders", async () => {
    const { root } = await render("<any-ripple-effect></any-ripple-effect>");

    expect(root.tagName.toLowerCase()).toBe("any-ripple-effect");
    expect(root).toHaveShadowRoot();
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-ripple-effect></any-ripple-effect>"
    );
    await setProps({
      unstyled: true,
      pt: {
        root: { class: "pt-root" },
        ink: { class: "pt-ink" },
      },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(root.classList.contains("pt-root")).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="ink"]').classList.contains(
        "pt-ink"
      )
    ).toBe(true);
  });
});
