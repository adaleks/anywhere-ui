import { describe, it, expect, render } from "@stencil/vitest";
import { afterEach, vi } from "vitest";
import "../message";

describe("any-message", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the text with the info severity and its icon by default", async () => {
    const { root, setProps, waitForChanges } = await render("<any-message></any-message>");
    await setProps({ text: "Changes are saved as you type." });
    await waitForChanges();
    const box = root.shadowRoot.querySelector('[part~="root"]');
    expect(box.classList.contains("any-message-info")).toBe(true);
    expect(box.getAttribute("role")).toBe("status");
    expect(root.getAttribute("severity")).toBe("info");
    expect(root.shadowRoot.querySelector(".any-message-content").textContent).toBe("Changes are saved as you type.");
    expect(root.shadowRoot.querySelector('[part~="icon"]').getAttribute("aria-hidden")).toBe("true");
    expect(root.shadowRoot.querySelector('[part~="closeButton"]')).toBeNull();
  });

  it("announces errors and warnings at once, the others politely", async () => {
    const { root, setProps, waitForChanges } = await render("<any-message></any-message>");
    for (const [severity, role] of [
      ["error", "alert"],
      ["warning", "alert"],
      ["success", "status"],
      ["secondary", "status"],
      ["contrast", "status"],
    ]) {
      await setProps({ severity, text: severity });
      await waitForChanges();
      const box = root.shadowRoot.querySelector(".any-message");
      expect(box.classList.contains(`any-message-${severity}`)).toBe(true);
      expect(box.getAttribute("role")).toBe(role);
    }
  });

  it("shows slotted content instead of the text", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-message><b>3 fields</b> need your attention.</any-message>"
    );
    await setProps({ text: "Ignored" });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-message-content slot")).not.toBeNull();
    expect(root.shadowRoot.querySelector(".any-message-content").textContent).not.toContain("Ignored");
  });

  it("hides the icon with showIcon false", async () => {
    const { root, setProps, waitForChanges } = await render("<any-message></any-message>");
    await setProps({ text: "No icon", showIcon: false });
    await waitForChanges();
    expect(root.shadowRoot.querySelector('[part~="icon"]')).toBeNull();
  });

  it("closes from the close button and emits visibleChange and aOnClose", async () => {
    const { root, setProps, waitForChanges } = await render("<any-message></any-message>");
    await setProps({ text: "Closable", closable: true });
    await waitForChanges();
    const visible: boolean[] = [];
    const reasons: string[] = [];
    root.addEventListener("visibleChange", (event: CustomEvent<boolean>) => visible.push(event.detail));
    root.addEventListener("aOnClose", (event: CustomEvent) => reasons.push(event.detail.reason));
    const button = root.shadowRoot.querySelector('[part~="closeButton"]') as HTMLElement;
    expect(button.tagName.toLowerCase()).toBe("any-button");
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitForChanges();
    expect(root.visible).toBe(false);
    expect(root.classList.contains("any-message-hidden")).toBe(true);
    expect(root.shadowRoot.querySelector(".any-message")).toBeNull();
    expect(visible).toEqual([false]);
    expect(reasons).toEqual(["button"]);

    await root.open();
    await waitForChanges();
    expect(root.visible).toBe(true);
    expect(root.shadowRoot.querySelector(".any-message")).not.toBeNull();
    expect(visible).toEqual([false, true]);
  });

  it("close() closes it once and reports the method", async () => {
    const { root, setProps, waitForChanges } = await render("<any-message></any-message>");
    await setProps({ text: "Closed by code" });
    await waitForChanges();
    const reasons: string[] = [];
    root.addEventListener("aOnClose", (event: CustomEvent) => reasons.push(event.detail.reason));
    await root.close();
    await root.close();
    await waitForChanges();
    expect(root.visible).toBe(false);
    expect(reasons).toEqual(["method"]);
  });

  it("closes on its own after life, and starts over when shown again", async () => {
    const { root, setProps, waitForChanges } = await render("<any-message></any-message>");
    await setProps({ text: "Saved" });
    await waitForChanges();
    // only the life timer and the clock are faked: Stencil's own scheduling stays real
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    root.life = 3000;
    const reasons: string[] = [];
    root.addEventListener("aOnClose", (event: CustomEvent) => reasons.push(event.detail.reason));
    vi.advanceTimersByTime(2900);
    expect(root.visible).toBe(true);
    vi.advanceTimersByTime(200);
    expect(root.visible).toBe(false);
    expect(reasons).toEqual(["life"]);

    root.visible = true;
    vi.advanceTimersByTime(2900);
    expect(root.visible).toBe(true);
    vi.advanceTimersByTime(200);
    expect(root.visible).toBe(false);
  });

  it("labels the close button from the translations or closeAriaLabel", async () => {
    const { root, setProps, waitForChanges } = await render("<any-message></any-message>");
    await setProps({ text: "Label", closable: true });
    await waitForChanges();
    const button = () => root.shadowRoot.querySelector('[part~="closeButton"]') as any;
    expect(button().pt.root["aria-label"]).toBe("Close");
    await setProps({ closeAriaLabel: "Dismiss the notice" });
    await waitForChanges();
    expect(button().pt.root["aria-label"]).toBe("Dismiss the notice");
  });

  it("applies pass through options", async () => {
    const { root, setProps, waitForChanges } = await render("<any-message></any-message>");
    await setProps({
      text: "PT",
      closable: true,
      pt: {
        root: { class: "pt-root" },
        icon: { class: "pt-icon" },
        content: { class: "pt-content" },
        closeButton: { class: "pt-close" },
      },
    });
    await waitForChanges();
    expect(root.shadowRoot.querySelector('[part~="root"]').classList.contains("pt-root")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="icon"]').classList.contains("pt-icon")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="content"]').classList.contains("pt-content")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="closeButton"]').classList.contains("pt-close")).toBe(true);
  });
});
