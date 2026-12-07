import { describe, it, expect, render } from "@stencil/vitest";
import "../listbox";

describe("any-listbox", () => {
  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render("<any-listbox></any-listbox>");
    await setProps({
      options: [
        { label: "One", value: "one" },
        { label: "Two", value: "two" },
      ],
      pt: {
        root: { class: "pt-root" },
        list: { class: "pt-list" },
        item: { class: "pt-item" },
      },
    });

    expect(
      root.shadowRoot.querySelector('[part~="root"]').classList.contains(
        "pt-root"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="list"]').classList.contains(
        "pt-list"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="item"]').classList.contains(
        "pt-item"
      )
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render("<any-listbox></any-listbox>");
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
