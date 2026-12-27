import { describe, it, expect, render } from "@stencil/vitest";
import "../input-number";
import "../../input-text/input-text";
import { formValue, recordFormValues } from "../../../utils/test/form";

recordFormValues();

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
      root.shadowRoot.querySelector('[part~="root"]').classList.contains("pt-root")
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="buttonGroup"]').classList.contains("pt-group")
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="upButton"]').classList.contains("pt-up")
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="downButton"]').classList.contains("pt-down")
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

    expect(root.shadowRoot.querySelector("any-input-text")).not.toBeNull();
  });

  it("submits the number, not the formatted text, under name", async () => {
    const { root, setProps } = await render("<any-input-number></any-input-number>");
    await setProps({ name: "price", mode: "currency", currency: "EUR", locale: "en-US", value: 1234.5 });

    expect(formValue(root, "price")).toBe("1234.5");

    await setProps({ value: null });
    expect(formValue(root, "price")).toBe("");

    await setProps({ value: 3, disabled: true });
    expect(formValue(root, "price")).toBeNull();
  });

  it("hands out the native input of its field", async () => {
    const { root } = await render("<any-input-number></any-input-number>");
    const field = root.shadowRoot.querySelector("any-input-text");
    const input = await (root as any).getNativeElement();

    expect(input).toBe(field.shadowRoot.querySelector("input"));
  });
});
