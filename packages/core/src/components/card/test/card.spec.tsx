import { describe, it, expect, render } from "@stencil/vitest";
import "../card";

const part = (root: HTMLElement, name: string) => root.shadowRoot.querySelector(`[part~="${name}"]`) as HTMLElement;

/** Lets the slot observer run, then the render it causes. */
const settle = async (waitForChanges: () => Promise<void>) => {
  await waitForChanges();
  await new Promise((resolve) => setTimeout(resolve));
  await waitForChanges();
};

const shown = (root: HTMLElement) =>
  ["header", "body", "caption", "title", "subtitle", "content", "footer"].filter((name) => !part(root, name).hidden);

describe("any-card", () => {
  it("leaves every section out while the card is empty, and adds no role or tab stop", async () => {
    const { root } = await render("<any-card></any-card>");
    expect(part(root, "root").classList.contains("any-card")).toBe(true);
    expect(shown(root)).toEqual([]);
    expect(part(root, "root").hasAttribute("role")).toBe(false);
    expect(part(root, "root").hasAttribute("tabindex")).toBe(false);
  });

  it("shows the header and subtitle props as the title and the subtitle", async () => {
    const { root, setProps, waitForChanges } = await render("<any-card></any-card>");
    await setProps({ header: "Advanced card", subtitle: "Card subtitle" });
    await waitForChanges();
    expect(shown(root)).toEqual(["body", "caption", "title", "subtitle"]);
    expect(part(root, "title").textContent).toBe("Advanced card");
    expect(part(root, "subtitle").textContent).toBe("Card subtitle");

    // only a title
    await setProps({ subtitle: null });
    await waitForChanges();
    expect(shown(root)).toEqual(["body", "caption", "title"]);
  });

  it("follows the slotted content: media, title, subtitle, content and footer", async () => {
    const { root, waitForChanges } = await render("<any-card></any-card>");
    const add = (tag: string, slot: string | null, text = "") => {
      const element = document.createElement(tag);
      if (slot) element.setAttribute("slot", slot);
      element.textContent = text;
      root.append(element);
      return element;
    };
    const image = add("img", "header");
    await settle(waitForChanges);
    expect(shown(root)).toEqual(["header"]);
    expect(part(root, "root").classList.contains("any-card-has-header")).toBe(true);

    add("h3", "title", "Slotted title");
    add("span", "subtitle", "Slotted subtitle");
    const content = add("p", null, "The content.");
    const footer = add("div", "footer", "Actions");
    await settle(waitForChanges);
    expect(shown(root)).toEqual(["header", "body", "caption", "title", "subtitle", "content", "footer"]);
    expect(part(root, "title").querySelector("slot[name='title']")).not.toBeNull();

    // removing the media and moving the footer into the content
    image.remove();
    footer.removeAttribute("slot");
    await settle(waitForChanges);
    expect(shown(root)).toEqual(["body", "caption", "title", "subtitle", "content"]);

    content.remove();
    footer.remove();
    await settle(waitForChanges);
    expect(shown(root)).toEqual(["body", "caption", "title", "subtitle"]);
  });

  it("counts a text node as content only when it is not blank", async () => {
    const { root, waitForChanges } = await render("<any-card></any-card>");
    const text = document.createTextNode("   \n  ");
    root.append(text);
    await settle(waitForChanges);
    expect(part(root, "content").hidden).toBe(true);
    text.textContent = "Plain text content";
    await settle(waitForChanges);
    expect(part(root, "content").hidden).toBe(false);
    expect(shown(root)).toEqual(["body", "content"]);
  });

  it("has Pass Through on every section, styleClass, anyStyle and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-card></any-card>");
    await setProps({
      header: "Title",
      styleClass: "extra",
      anyStyle: { maxWidth: "20rem" },
      pt: {
        root: { class: "custom-root" },
        header: { "data-x": "header" },
        body: { class: "custom-body" },
        caption: { "data-x": "caption" },
        title: { class: "custom-title" },
        subtitle: { "data-x": "subtitle" },
        content: { class: "custom-content" },
        footer: { "data-x": "footer" },
      },
      unstyled: true,
    });
    await waitForChanges();
    expect(part(root, "root").classList.contains("custom-root")).toBe(true);
    expect(part(root, "root").classList.contains("extra")).toBe(true);
    expect(part(root, "root").style.maxWidth).toBe("20rem");
    expect(part(root, "header").getAttribute("data-x")).toBe("header");
    expect(part(root, "body").classList.contains("custom-body")).toBe(true);
    expect(part(root, "caption").getAttribute("data-x")).toBe("caption");
    expect(part(root, "title").classList.contains("custom-title")).toBe(true);
    expect(part(root, "subtitle").getAttribute("data-x")).toBe("subtitle");
    expect(part(root, "content").classList.contains("custom-content")).toBe(true);
    expect(part(root, "footer").getAttribute("data-x")).toBe("footer");
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
