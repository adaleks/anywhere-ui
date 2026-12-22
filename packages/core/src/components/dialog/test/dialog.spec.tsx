import { describe, it, expect, render } from "@stencil/vitest";
import "../dialog";

const panel = (root: any) =>
  root.shadowRoot.querySelector('[part~="panel"]') as HTMLElement;

describe("any-dialog", () => {
  it("renders a hidden dialog with panel semantics", async () => {
    const { root } = await render("<any-dialog>Body</any-dialog>");

    expect(root.tagName.toLowerCase()).toBe("any-dialog");
    expect(panel(root).getAttribute("role")).toBe("dialog");
    expect(panel(root).getAttribute("aria-modal")).toBe("true");
    expect(root.shadowRoot.querySelector('[part~="header"]')).not.toBeNull();
    expect(root.shadowRoot.querySelector('[part~="content"]')).not.toBeNull();
    expect(root.shadowRoot.querySelector('[part~="footer"]')).not.toBeNull();
  });

  it("opens and closes through the visible prop", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-dialog>Body</any-dialog>"
    );
    await setProps({ visible: true });
    await waitForChanges();

    expect(root.classList.contains("any-dialog-open")).toBe(true);
    expect(panel(root).hidden).toBe(false);

    await setProps({ visible: false });
    await waitForChanges();
    expect(root.classList.contains("any-dialog-open")).toBe(false);
  });

  it("applies pt classes to the dialog sections", async () => {
    const { root, setProps } = await render(
      "<any-dialog>Body</any-dialog>"
    );
    await setProps({
      pt: {
        panel: { class: "pt-panel" },
        header: { class: "pt-header" },
        content: { class: "pt-content" },
      },
    });

    expect(panel(root).classList.contains("pt-panel")).toBe(true);
    expect(
      root.shadowRoot
        .querySelector('[part~="header"]')
        .classList.contains("pt-header")
    ).toBe(true);
    expect(
      root.shadowRoot
        .querySelector('[part~="content"]')
        .classList.contains("pt-content")
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render("<any-dialog></any-dialog>");
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });

  it("hides the footer region without footer content", async () => {
    const footer = (root: any) => root.shadowRoot.querySelector('[part~="footer"]');
    const { root: empty } = await render("<any-dialog>Body</any-dialog>");
    expect(footer(empty).classList.contains("any-dialog-footer-empty")).toBe(true);

    const { root: filled } = await render(
      '<any-dialog>Body<div slot="footer">Save</div></any-dialog>'
    );
    expect(footer(filled).classList.contains("any-dialog-footer-empty")).toBe(false);
  });
});
