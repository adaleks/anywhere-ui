import { describe, it, expect, render } from "@stencil/vitest";
import "../contextmenu";
import "../../menu/menu";

describe("any-contextmenu", () => {
  it("opens on contextmenu and emits the selected item", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-contextmenu><div>Right click</div></any-contextmenu>"
    );
    await setProps({
      items: [{ label: "Copy" }, { label: "Paste" }],
    });
    await waitForChanges();

    const selected: any[] = [];
    root.addEventListener("aOnItemSelect", (event: CustomEvent) => {
      selected.push(event.detail.item);
    });

    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      composed: true,
      clientX: 12,
      clientY: 16,
    });
    root.dispatchEvent(event);
    await waitForChanges();

    const panel = root.shadowRoot.querySelector(
      ".any-contextmenu-panel"
    ) as HTMLElement;
    expect(panel.hidden).toBe(false);
    const menu = panel.querySelector("any-menu");
    expect(menu).not.toBeNull();

    menu.dispatchEvent(
      new CustomEvent("aOnItemSelect", {
        detail: { item: { label: "Copy" }, originalEvent: new Event("click") },
      })
    );
    await waitForChanges();

    expect(selected[0].label).toBe("Copy");
    expect(panel.hidden).toBe(true);
  });

  it("applies pt classes and unstyled mode", async () => {
    const { root, setProps } = await render(
      "<any-contextmenu><div>Trigger</div></any-contextmenu>"
    );
    await setProps({
      items: [{ label: "One" }],
      unstyled: true,
      pt: { panel: { class: "pt-panel" } },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(
      root.shadowRoot
        .querySelector(".any-contextmenu-panel")
        .classList.contains("pt-panel")
    ).toBe(true);
  });
});
