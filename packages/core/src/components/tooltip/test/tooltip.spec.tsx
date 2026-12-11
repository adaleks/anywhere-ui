import { describe, it, expect, render } from "@stencil/vitest";
import "../tooltip";

const panel = (root: any) =>
  root.shadowRoot.querySelector('[part~="panel"]') as HTMLElement;

describe("any-tooltip", () => {
  it("shows content on pointer enter and hides on leave", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-tooltip><button>Trigger</button></any-tooltip>"
    );
    await setProps({ content: "Helpful text" });
    await waitForChanges();

    expect(panel(root).hidden).toBe(true);

    const trigger = root.querySelector("button");
    trigger.dispatchEvent(new MouseEvent("pointerenter", { bubbles: true }));
    await waitForChanges();
    expect(panel(root).hidden).toBe(false);
    expect(panel(root).textContent).toContain("Helpful text");
    expect(trigger.getAttribute("aria-describedby")).toBe(panel(root).id);

    trigger.dispatchEvent(new MouseEvent("pointerleave", { bubbles: true }));
    await waitForChanges();
    expect(panel(root).hidden).toBe(true);
    expect(trigger.hasAttribute("aria-describedby")).toBe(false);
  });

  it("does not show while disabled", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-tooltip><button>Trigger</button></any-tooltip>"
    );
    await setProps({ content: "Helpful text", disabled: true });
    await waitForChanges();

    root.dispatchEvent(new MouseEvent("pointerenter", { bubbles: true }));
    await waitForChanges();
    expect(panel(root).hidden).toBe(true);
  });

  it("applies pt classes and the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-tooltip><button>Trigger</button></any-tooltip>"
    );
    await setProps({
      unstyled: true,
      pt: {
        panel: { class: "pt-panel" },
        content: { class: "pt-content" },
      },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(panel(root).classList.contains("pt-panel")).toBe(true);
    expect(
      root.shadowRoot
        .querySelector('[part~="content"]')
        .classList.contains("pt-content")
    ).toBe(true);
  });
});
