import { describe, it, expect, render } from "@stencil/vitest";
import "../overlay";

describe("any-overlay", () => {
  it("renders", async () => {
    const { root } = await render("<any-overlay></any-overlay>");

    expect(root.tagName.toLowerCase()).toBe("any-overlay");
    expect(root).toHaveShadowRoot();
  });

  it("renders the mobile sheet with its sections and dialog semantics", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-overlay><button>Belgrade</button></any-overlay>"
    );
    await setProps({ deviceMode: "mobile", header: "Choose a city" });
    await setProps({ visible: true });
    await waitForChanges();

    expect(root.getAttribute("data-any-device-mode")).toBe("mobile");
    const shadow = root.shadowRoot!;
    for (const part of ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"]) {
      expect(shadow.querySelector(`[part~="${part}"]`)).not.toBeNull();
    }
    const sheet = shadow.querySelector(".any-overlay-sheet")!;
    expect(sheet.getAttribute("role")).toBe("dialog");
    expect(sheet.getAttribute("aria-modal")).toBe("true");
    expect(shadow.getElementById(sheet.getAttribute("aria-labelledby")!)?.textContent).toBe(
      "Choose a city"
    );
    expect(shadow.querySelector(".any-overlay")).toBeNull();
  });

  it("asks the owner to close on a backdrop tap", async () => {
    const { root, setProps, waitForChanges } = await render("<any-overlay></any-overlay>");
    await setProps({ deviceMode: "mobile" });
    await setProps({ visible: true });
    await waitForChanges();
    const reasons: string[] = [];
    root.addEventListener("aOnDismiss", (event: CustomEvent) => reasons.push(event.detail.reason));

    (root.shadowRoot!.querySelector(".any-overlay-backdrop") as HTMLElement).click();

    expect(reasons).toEqual(["backdrop"]);
  });

  it("shows a close button instead of the handle in full screen", async () => {
    const { root, setProps, waitForChanges } = await render("<any-overlay></any-overlay>");
    await setProps({ deviceMode: "mobile", mobilePresentation: "fullscreen" });
    await setProps({ visible: true });
    await waitForChanges();
    const shadow = root.shadowRoot!;

    expect(shadow.querySelector(".any-overlay-sheet-handle")).toBeNull();
    expect(shadow.querySelector(".any-overlay-sheet-close")?.getAttribute("aria-label")).toBe("Close");
  });
  it("marks the host as a manual popover when appended to the body", async () => {
    const { root, setProps, waitForChanges } = await render("<any-overlay></any-overlay>");
    expect(root.hasAttribute("popover")).toBe(false);
    await setProps({ appendTo: "body" });
    await waitForChanges();
    expect(root.getAttribute("popover")).toBe("manual");
  });
});
