import { describe, it, expect, render } from "@stencil/vitest";
import "../drawer";

const panel = (root: any) =>
  root.shadowRoot.querySelector('[part~="panel"]') as HTMLElement;

describe("any-drawer", () => {
  it("renders a dialog panel with the right position by default", async () => {
    const { root } = await render(
      "<any-drawer>Body</any-drawer>"
    );

    expect(panel(root).getAttribute("role")).toBe("dialog");
    expect(panel(root).classList.contains("any-drawer-right")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="mask"]')).not.toBeNull();
  });

  it("applies the requested position and size", async () => {
    const { root, setProps } = await render("<any-drawer></any-drawer>");
    await setProps({ position: "left", size: "24rem" });

    expect(panel(root).classList.contains("any-drawer-left")).toBe(true);
    expect(panel(root).style.width).toBe("24rem");
  });

  it("opens and closes through the visible prop", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-drawer></any-drawer>"
    );
    await setProps({ visible: true });
    await waitForChanges();

    expect(root.classList.contains("any-drawer-open")).toBe(true);
    expect(panel(root).hidden).toBe(false);

    await setProps({ visible: false });
    await waitForChanges();
    expect(root.classList.contains("any-drawer-open")).toBe(false);
  });

  it("applies pt classes to the drawer sections", async () => {
    const { root, setProps } = await render("<any-drawer></any-drawer>");
    await setProps({
      pt: {
        panel: { class: "pt-panel" },
        content: { class: "pt-content" },
      },
    });

    expect(panel(root).classList.contains("pt-panel")).toBe(true);
    expect(
      root.shadowRoot
        .querySelector('[part~="content"]')
        .classList.contains("pt-content")
    ).toBe(true);
  });

  it("hides the footer region without footer content", async () => {
    const footer = (root: any) => root.shadowRoot.querySelector('[part~="footer"]');
    const { root: empty } = await render("<any-drawer>Body</any-drawer>");
    expect(footer(empty).classList.contains("any-drawer-footer-empty")).toBe(true);

    const { root: filled } = await render(
      '<any-drawer>Body<div slot="footer">Apply</div></any-drawer>'
    );
    expect(footer(filled).classList.contains("any-drawer-footer-empty")).toBe(false);
  });
});
