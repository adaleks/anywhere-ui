import { describe, it, expect, render } from "@stencil/vitest";
import "../radio-button";

describe("any-radio-button", () => {
  it("renders", async () => {
    const { root } = await render("<any-radio-button></any-radio-button>");

    expect(root.tagName.toLowerCase()).toBe("any-radio-button");
    expect(root).toHaveShadowRoot();
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-radio-button></any-radio-button>"
    );
    await setProps({
      label: "Option",
      pt: {
        root: { class: "pt-root" },
        box: { class: "pt-box" },
        label: { class: "pt-label" },
      },
    });

    expect(
      root.shadowRoot.querySelector('[part~="root"]').classList.contains(
        "pt-root"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="box"]').classList.contains(
        "pt-box"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="label"]').classList.contains(
        "pt-label"
      )
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-radio-button></any-radio-button>"
    );
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });

  it("is not selected while readonly (#395)", async () => {
    const { root, setProps, waitForChanges } = await render("<any-radio-button></any-radio-button>");
    await setProps({ value: "a", label: "A", readonly: true });
    const selects: Event[] = [];
    root.addEventListener("aOnSelect", (event) => selects.push(event));

    root.shadowRoot.querySelector<HTMLElement>(".any-radiobutton-box").click();
    root.shadowRoot.querySelector<HTMLElement>(".any-radiobutton-label").click();
    await waitForChanges();
    expect(selects).toHaveLength(0);
    expect(root.shadowRoot.querySelector(".any-radiobutton").classList).not.toContain("any-radiobutton-checked");

    await setProps({ readonly: false });
    root.shadowRoot.querySelector<HTMLElement>(".any-radiobutton-box").click();
    await waitForChanges();
    expect(selects).toHaveLength(1);
  });
});
