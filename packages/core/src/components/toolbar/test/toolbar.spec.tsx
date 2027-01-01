import { describe, it, expect, render } from "@stencil/vitest";
import "../toolbar";

const part = (root: HTMLElement, name: string) => root.shadowRoot.querySelector(`[part~="${name}"]`) as HTMLElement;

/** Lets the slot observer run, then the render it causes. */
const settle = async (waitForChanges: () => Promise<void>) => {
  await waitForChanges();
  await new Promise((resolve) => setTimeout(resolve));
  await waitForChanges();
};

const shown = (root: HTMLElement) => ["root", "start", "center", "end"].filter((name) => !part(root, name).hidden);

describe("any-toolbar", () => {
  it("is a toolbar named by ariaLabel, and is left out while it is empty", async () => {
    const { root, setProps, waitForChanges } = await render("<any-toolbar></any-toolbar>");
    const toolbar = part(root, "root");
    expect(toolbar.getAttribute("role")).toBe("toolbar");
    expect(toolbar.classList.contains("any-toolbar")).toBe(true);
    expect(toolbar.hasAttribute("aria-label")).toBe(false);
    expect(toolbar.hasAttribute("tabindex")).toBe(false);
    expect(shown(root)).toEqual([]);

    await setProps({ ariaLabel: "Text formatting" });
    await waitForChanges();
    expect(toolbar.getAttribute("aria-label")).toBe("Text formatting");
  });

  it("follows the slotted content: start, content without a slot, center and end", async () => {
    const { root, waitForChanges } = await render("<any-toolbar></any-toolbar>");
    const add = (slot: string | null, text: string) => {
      const element = document.createElement("button");
      if (slot) element.setAttribute("slot", slot);
      element.textContent = text;
      root.append(element);
      return element;
    };
    const end = add("end", "Search");
    await settle(waitForChanges);
    expect(shown(root)).toEqual(["root", "end"]);

    const plain = add(null, "New");
    await settle(waitForChanges);
    // content without a slot joins the start group, after the start slot
    expect(shown(root)).toEqual(["root", "start", "end"]);
    const slots = Array.from(part(root, "start").querySelectorAll("slot")).map((slot) => slot.getAttribute("name"));
    expect(slots).toEqual(["start", null]);

    const center = add("center", "Title");
    await settle(waitForChanges);
    expect(shown(root)).toEqual(["root", "start", "center", "end"]);
    expect(part(root, "root").classList.contains("any-toolbar-has-center")).toBe(true);

    plain.remove();
    center.remove();
    await settle(waitForChanges);
    expect(shown(root)).toEqual(["root", "end"]);
    expect(part(root, "root").classList.contains("any-toolbar-has-center")).toBe(false);

    end.remove();
    await settle(waitForChanges);
    expect(shown(root)).toEqual([]);
  });

  it("wraps by default and scrolls one row with overflow=\"scroll\"", async () => {
    const { root, setProps, waitForChanges } = await render("<any-toolbar><button>New</button></any-toolbar>");
    expect(part(root, "root").classList.contains("any-toolbar-scroll")).toBe(false);
    await setProps({ overflow: "scroll" });
    await waitForChanges();
    expect(part(root, "root").classList.contains("any-toolbar-scroll")).toBe(true);
    // an unknown value falls back to wrapping
    await setProps({ overflow: "sideways" });
    await waitForChanges();
    expect(part(root, "root").classList.contains("any-toolbar-scroll")).toBe(false);
  });

  it("has Pass Through on every section, styleClass, anyStyle and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-toolbar><button>New</button></any-toolbar>");
    await setProps({
      styleClass: "extra",
      anyStyle: { maxWidth: "40rem" },
      pt: {
        root: { class: "custom-root" },
        start: { "data-x": "start" },
        center: { class: "custom-center" },
        end: { "data-x": "end" },
      },
      unstyled: true,
    });
    await waitForChanges();
    expect(part(root, "root").classList.contains("custom-root")).toBe(true);
    expect(part(root, "root").classList.contains("extra")).toBe(true);
    expect(part(root, "root").style.maxWidth).toBe("40rem");
    expect(part(root, "start").getAttribute("data-x")).toBe("start");
    expect(part(root, "center").classList.contains("custom-center")).toBe(true);
    expect(part(root, "end").getAttribute("data-x")).toBe("end");
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
