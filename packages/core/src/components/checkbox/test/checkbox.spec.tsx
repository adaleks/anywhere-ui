import { describe, it, expect, render } from "@stencil/vitest";
import { vi } from "vitest";
import "../checkbox";
import { config } from "../../../global/config";

const getBox = (root: HTMLElement) =>
  root.shadowRoot.querySelector(".any-checkbox-box") as HTMLElement;

const getInput = (root: HTMLElement) =>
  root.shadowRoot.querySelector('input[type="checkbox"]') as HTMLInputElement;

describe("any-checkbox", () => {
  it("renders a native checkbox input", async () => {
    const { root } = await render("<any-checkbox></any-checkbox>");

    expect(getInput(root)).toBeTruthy();
  });

  it("toggles the checked state when the box is clicked", async () => {
    const { root, waitForChanges } = await render("<any-checkbox></any-checkbox>");

    expect((root as any).checked).toBe(false);

    getBox(root).click();
    await waitForChanges();
    expect((root as any).checked).toBe(true);

    getBox(root).click();
    await waitForChanges();
    expect((root as any).checked).toBe(false);
  });

  it("emits valueChange with the checked state and value", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-checkbox></any-checkbox>"
    );
    await setProps({ value: "on" });

    const eventSpy = vi.fn();
    root.addEventListener("valueChange", eventSpy);

    getBox(root).click();
    await waitForChanges();

    expect(eventSpy).toHaveBeenCalledTimes(1);
    expect(eventSpy.mock.calls[0][0].detail).toEqual({
      checked: true,
      value: "on",
    });
  });

  it("focuses the checkbox input when inputFocus is called", async () => {
    const { root } = await render("<any-checkbox></any-checkbox>");

    const input = getInput(root);
    const focusSpy = vi.spyOn(input, "focus");

    await (root as any).inputFocus();

    expect(focusSpy).toHaveBeenCalled();
  });

  it("renders the label when the label prop is provided", async () => {
    const { root, setProps } = await render("<any-checkbox></any-checkbox>");
    await setProps({ label: "Test Label" });

    expect(
      root.shadowRoot.querySelector(".any-checkbox-label").textContent
    ).toBe("Test Label");
  });

  it("applies styleClass and labelStyleClass", async () => {
    const { root, setProps } = await render("<any-checkbox></any-checkbox>");
    await setProps({
      label: "Label",
      styleClass: "custom-style",
      labelStyleClass: "label-custom-style",
    });

    expect(
      root.shadowRoot
        .querySelector(".any-checkbox")
        .classList.contains("custom-style")
    ).toBe(true);
    expect(
      root.shadowRoot
        .querySelector(".any-checkbox-label")
        .classList.contains("label-custom-style")
    ).toBe(true);
  });

  it("renders the indeterminate state and clears it on toggle", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-checkbox></any-checkbox>"
    );
    await setProps({ binary: true, indeterminate: true });
    await waitForChanges();

    const input = getInput(root);
    expect(input.getAttribute("aria-checked")).toBe("mixed");
    expect(input.indeterminate).toBe(true);
    expect(getBox(root).classList.contains("any-highlight")).toBe(true);
    expect(
      root.shadowRoot.querySelector(".any-checkbox-indeterminate-icon")
    ).toBeTruthy();

    getBox(root).click();
    await waitForChanges();

    expect((root as any).checked).toBe(true);
    expect((root as any).indeterminate).toBe(false);
    expect(getInput(root).getAttribute("aria-checked")).toBe("true");
    expect(
      root.shadowRoot.querySelector(".any-checkbox-indeterminate-icon")
    ).toBeNull();
  });

  it("disables the native input when disabled", async () => {
    const { root, setProps } = await render("<any-checkbox></any-checkbox>");
    await setProps({ disabled: true });

    expect(getInput(root).disabled).toBe(true);
  });

  it("renders the icon container element", async () => {
    const { root, setProps } = await render("<any-checkbox></any-checkbox>");
    await setProps({ checkboxIcon: "fa-solid:check" });

    expect(root.shadowRoot.querySelector(".any-checkbox-icon")).toBeTruthy();
  });

  it("mirrors the checked state into value when binary", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-checkbox></any-checkbox>"
    );
    await setProps({ binary: true });

    // clicking the native checkbox toggles `checked` and fires `change`
    getInput(root).click();
    await waitForChanges();

    expect((root as any).checked).toBe(true);
    expect((root as any).value).toBe(true);
  });

  it("applies pass through classes, styles and parts", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-checkbox></any-checkbox>"
    );
    await setProps({
      label: "Label",
      pt: {
        root: { class: "pt-root", "data-pt": "root" },
        box: ({ state }) => ({
          class: { "pt-box-checked": state.checked },
          style: { borderRadius: "2px" },
        }),
        label: { class: "pt-label" },
      },
    });

    const rootElement = root.shadowRoot.querySelector(
      '[part~="root"]'
    ) as HTMLElement;
    const box = getBox(root);
    const label = root.shadowRoot.querySelector(
      '[part~="label"]'
    ) as HTMLElement;

    expect(rootElement.classList.contains("pt-root")).toBe(true);
    expect(rootElement.getAttribute("data-pt")).toBe("root");
    expect(box.getAttribute("part")).toContain("box");
    expect(box.classList.contains("pt-box-checked")).toBe(false);
    expect(box.getAttribute("style")).toContain("border-radius");

    box.click();
    await waitForChanges();

    expect(box.classList.contains("pt-box-checked")).toBe(true);
    expect(label.classList.contains("pt-label")).toBe(true);
  });

  it("reads global PT options and the unstyled config", async () => {
    config.set("pt", { checkbox: { box: { class: "global-pt-box" } } });
    config.set("unstyled", true);

    try {
      const { root } = await render("<any-checkbox></any-checkbox>");

      expect(root.classList.contains("any-unstyled")).toBe(true);
      expect(getBox(root).classList.contains("global-pt-box")).toBe(true);
    } finally {
      config.set("pt", {});
      config.set("unstyled", false);
    }
  });
});