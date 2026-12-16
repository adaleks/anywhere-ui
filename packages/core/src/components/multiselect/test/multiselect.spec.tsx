import { describe, it, expect, render } from "@stencil/vitest";
import "../multiselect";
import "../../chip/chip";

describe("any-multiselect", () => {
  it("renders", async () => {
    const { root } = await render("<any-multiselect></any-multiselect>");

    expect(root.tagName.toLowerCase()).toBe("any-multiselect");
    expect(root).toHaveShadowRoot();
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-multiselect></any-multiselect>"
    );
    await setProps({
      pt: {
        root: { class: "pt-root" },
        label: { class: "pt-label" },
        trigger: { class: "pt-trigger" },
        panel: { class: "pt-panel" },
      },
    });

    expect(
      root.shadowRoot.querySelector('[part~="root"]').classList.contains(
        "pt-root"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="label"]').classList.contains(
        "pt-label"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="trigger"]').classList.contains(
        "pt-trigger"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="panel"]').classList.contains(
        "pt-panel"
      )
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-multiselect></any-multiselect>"
    );
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });

  it("shows removable chips with display chip", async () => {
    const { root, setProps, waitForChanges } = await render("<any-multiselect></any-multiselect>");
    await setProps({
      display: "chip",
      options: [
        { label: "React", value: "react" },
        { label: "Vue", value: "vue" },
        { label: "Angular", value: "angular" },
      ],
      value: ["react", "vue"],
    });
    await waitForChanges();
    const changes: any[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail.value));
    const chips = Array.from(root.shadowRoot.querySelectorAll<any>("any-chip"));
    expect(chips.map((chip) => chip.label)).toEqual(["React", "Vue"]);
    expect(chips.every((chip) => chip.removable && chip.anyTabIndex === -1)).toBe(true);

    // A chip remove event drops that value and keeps the chip list in control.
    const removeEvent = new CustomEvent("aOnRemove", {
      detail: { label: "React", originalEvent: new Event("click") },
      cancelable: true,
    });
    chips[0].dispatchEvent(removeEvent);
    await waitForChanges();
    expect(removeEvent.defaultPrevented).toBe(true);
    expect(root.value).toEqual(["vue"]);

    // Backspace in the focused field removes the last chip.
    const input = root.shadowRoot.querySelector("input");
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true, cancelable: true }));
    await waitForChanges();
    expect(root.value).toEqual([]);
    expect(changes).toEqual([["vue"], []]);
    expect(root.shadowRoot.querySelectorAll("any-chip")).toHaveLength(0);
  });

  it("does not remove chips when disabled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-multiselect></any-multiselect>");
    await setProps({
      display: "chip",
      disabled: true,
      options: [{ label: "React", value: "react" }],
      value: ["react"],
    });
    await waitForChanges();
    const chip = root.shadowRoot.querySelector<any>("any-chip");
    expect(chip.removable).toBe(false);
    root.shadowRoot.querySelector("input").dispatchEvent(
      new KeyboardEvent("keydown", { key: "Backspace", bubbles: true, cancelable: true })
    );
    await waitForChanges();
    expect(root.value).toEqual(["react"]);
  });
});
