import { describe, it, expect, render } from "@stencil/vitest";
import "../menubar";

describe("any-menubar", () => {
  it("renders a horizontal menu and forwards item selections", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-menubar></any-menubar>"
    );
    await setProps({ items: [{ label: "File" }, { label: "Help" }] });
    await waitForChanges();

    const menu = root.shadowRoot.querySelector("any-menu") as any;
    expect(menu).not.toBeNull();

    const selected: any[] = [];
    root.addEventListener("aOnItemSelect", (event: CustomEvent) => {
      selected.push(event.detail.item);
    });
    menu.dispatchEvent(
      new CustomEvent("aOnItemSelect", {
        detail: { item: { label: "File" }, originalEvent: new Event("click") },
      })
    );
    await waitForChanges();
    expect(selected[0].label).toBe("File");
  });

  it("renders with an unstyled menu", async () => {
    const { root, setProps } = await render("<any-menubar></any-menubar>");
    await setProps({ items: [{ label: "One" }], unstyled: true });

    expect(root.shadowRoot.querySelector("any-menu")).not.toBeNull();
  });
});
