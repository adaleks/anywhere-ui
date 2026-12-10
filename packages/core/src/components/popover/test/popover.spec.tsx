import { describe, it, expect, render } from "@stencil/vitest";
import "../popover";

const panel = (root: any) =>
  root.shadowRoot.querySelector('[part~="panel"]') as HTMLElement;

describe("any-popover", () => {
  it("toggles from its trigger and closes on outside pointerdown", async () => {
    const { root, waitForChanges } = await render(
      '<any-popover><button slot="trigger">Open</button><p>Content</p></any-popover>'
    );
    const trigger = root.querySelector("button");
    await waitForChanges();
    expect(panel(root).hidden).toBe(true);

    trigger.click();
    await waitForChanges();
    expect(root.visible).toBe(true);
    expect(panel(root).hidden).toBe(false);
    expect(root.textContent).toContain("Content");

    const outside = document.createEvent("Event");
    outside.initEvent("pointerdown", true, true);
    document.body.dispatchEvent(outside);
    await waitForChanges();
    expect(root.visible).toBe(false);
    expect(panel(root).hidden).toBe(true);
  });

  it("opens through the visible prop and applies pt classes", async () => {
    const { root, setProps, waitForChanges } = await render(
      '<any-popover><button slot="trigger">Open</button><p>Content</p></any-popover>'
    );
    await setProps({
      visible: true,
      unstyled: true,
      pt: { panel: { class: "pt-panel" }, content: { class: "pt-content" } },
    });
    await waitForChanges();

    expect(root.visible).toBe(true);
    expect(panel(root).hidden).toBe(false);
    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(panel(root).classList.contains("pt-panel")).toBe(true);
    expect(
      root.shadowRoot
        .querySelector('[part~="content"]')
        .classList.contains("pt-content")
    ).toBe(true);
  });
});
