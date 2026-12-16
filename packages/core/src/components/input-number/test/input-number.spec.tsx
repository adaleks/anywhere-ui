import { describe, it, expect, render } from "@stencil/vitest";
import "../input-number";

describe("any-input-number", () => {
  it("renders", async () => {
    const { root } = await render("<any-input-number></any-input-number>");

    expect(root.tagName.toLowerCase()).toBe("any-input-number");
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-input-number></any-input-number>"
    );
    await setProps({
      showButtons: true,
      buttonLayout: "stacked",
      pt: {
        root: { class: "pt-root" },
        buttonGroup: { class: "pt-group" },
        upButton: { class: "pt-up" },
        downButton: { class: "pt-down" },
      },
    });

    expect(
      root.querySelector('[part~="root"]').classList.contains("pt-root")
    ).toBe(true);
    expect(
      root.querySelector('[part~="buttonGroup"]').classList.contains("pt-group")
    ).toBe(true);
    expect(
      root.querySelector('[part~="upButton"]').classList.contains("pt-up")
    ).toBe(true);
    expect(
      root.querySelector('[part~="downButton"]').classList.contains("pt-down")
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-input-number></any-input-number>"
    );
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });

  it("tolerates a null locale", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-input-number></any-input-number>"
    );
    await setProps({ locale: null, value: 5 });
    await waitForChanges();

    expect(root.querySelector("any-input-text")).not.toBeNull();
  });

});
