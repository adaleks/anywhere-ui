import { describe, it, expect, render } from "@stencil/vitest";
import "../toggle-button";

describe("any-toggle-button", () => {
  it("renders the off state as an unpressed button", async () => {
    const { root, waitForChanges } = await render("<any-toggle-button></any-toggle-button>");
    await waitForChanges();
    const button = root.shadowRoot.querySelector("button");
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.getAttribute("type")).toBe("button");
    expect(root.shadowRoot.querySelector(".any-togglebutton-label").textContent).toBe("No");
    expect(root.querySelector<HTMLInputElement>("input.aux-input").value).toBe("");
  });

  it("toggles on click and emits valueChange", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-toggle-button></any-toggle-button>"
    );
    await setProps({ checkedLabel: "Bold on", uncheckedLabel: "Bold off", name: "bold" });
    const changes: any[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail));

    root.shadowRoot.querySelector("button").click();
    await waitForChanges();
    expect(root.checked).toBe(true);
    expect(changes).toHaveLength(1);
    expect(changes[0].checked).toBe(true);
    const button = root.shadowRoot.querySelector("button");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button.classList.contains("any-togglebutton-checked")).toBe(true);
    expect(root.shadowRoot.querySelector(".any-togglebutton-label").textContent).toBe("Bold on");
    const hidden = root.querySelector<HTMLInputElement>("input.aux-input");
    expect(hidden.name).toBe("bold");
    expect(hidden.value).toBe("true");

    button.click();
    await waitForChanges();
    expect(root.checked).toBe(false);
    expect(changes.map((change) => change.checked)).toEqual([true, false]);
  });

  it("does not toggle when disabled or readonly", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-toggle-button></any-toggle-button>"
    );
    const changes: any[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail));

    await setProps({ disabled: true });
    const button = root.shadowRoot.querySelector("button");
    expect(button.disabled).toBe(true);
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await root.setFocus();
    await waitForChanges();
    expect(root.checked).toBe(false);
    expect(root.shadowRoot.activeElement).toBeNull();

    await setProps({ disabled: false, readonly: true });
    button.click();
    await waitForChanges();
    expect(root.checked).toBe(false);
    expect(changes).toHaveLength(0);
  });

  it("wires validation and helper text", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-toggle-button></any-toggle-button>"
    );
    await setProps({ invalid: true, required: true, helperText: "Accept to continue", inputId: "terms" });
    await waitForChanges();
    const button = root.shadowRoot.querySelector("button");
    expect(button.getAttribute("aria-invalid")).toBe("true");
    expect(button.getAttribute("aria-required")).toBe("true");
    expect(button.getAttribute("aria-describedby")).toBe("terms-helper");
    const helper = root.shadowRoot.querySelector("#terms-helper");
    expect(helper.textContent).toBe("Accept to continue");
    expect(helper.classList.contains("any-invalid-helper")).toBe(true);
  });

  it("renders slotted content instead of the label", async () => {
    const { root } = await render(
      "<any-toggle-button><strong>B</strong></any-toggle-button>"
    );
    expect(root.shadowRoot.querySelector("slot")).not.toBeNull();
    expect(root.shadowRoot.querySelector(".any-togglebutton-label")).toBeNull();
  });
});
