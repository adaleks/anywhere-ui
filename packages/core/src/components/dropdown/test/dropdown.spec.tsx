import { describe, it, expect, render } from "@stencil/vitest";
import "../dropdown";

describe("any-dropdown", () => {
  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render("<any-dropdown></any-dropdown>");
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
    const { root, setProps } = await render("<any-dropdown></any-dropdown>");
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
  it("picks options with the arrow keys and opens with Space", async () => {
    const { root, setProps, waitForChanges } = await render("<any-dropdown></any-dropdown>");
    await setProps({
      options: [
        { label: "Core", value: "core" },
        { label: "Ops", value: "ops", disabled: true },
        { label: "Design", value: "design" },
      ],
    });
    await waitForChanges();
    const values: any[] = [];
    root.addEventListener("valueChange", (event: any) => values.push(event.detail.value));
    const box = root.shadowRoot.querySelector<HTMLElement>('[role="combobox"]');
    const press = (key: string, init: KeyboardEventInit = {}) => {
      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
      box.dispatchEvent(event);
      return event;
    };

    expect(box.getAttribute("aria-expanded")).toBe("false");
    press("ArrowDown");
    await waitForChanges();
    press("ArrowDown");
    await waitForChanges();
    // The disabled option is skipped.
    expect(values).toEqual(["core", "design"]);
    expect((root as any).value).toBe("design");
    press("ArrowUp");
    await waitForChanges();
    expect((root as any).value).toBe("core");

    // Enter and Escape on a closed dropdown are left to the page.
    expect(press("Enter").defaultPrevented).toBe(false);
    expect(press("Escape").defaultPrevented).toBe(false);

    press(" ");
    await waitForChanges();
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(press("Escape").defaultPrevented).toBe(true);
    await waitForChanges();
    expect(box.getAttribute("aria-expanded")).toBe("false");

    await setProps({ disabled: true });
    press("ArrowDown");
    await waitForChanges();
    expect((root as any).value).toBe("core");
  });
});
