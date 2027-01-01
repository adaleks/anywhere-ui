import { describe, it, expect, render } from "@stencil/vitest";
import "../panel";

const part = (root: HTMLElement, name: string) => root.shadowRoot.querySelector(`[part~="${name}"]`) as HTMLElement;

const settle = async (waitForChanges: () => Promise<void>) => {
  await waitForChanges();
  await new Promise((resolve) => setTimeout(resolve));
  await waitForChanges();
};

describe("any-panel", () => {
  it("shows the header prop as the title, with no toggle button unless toggleable", async () => {
    const { root, setProps, waitForChanges } = await render("<any-panel></any-panel>");
    // empty: no header, no content, no footer
    expect(part(root, "header").hidden).toBe(true);
    expect(part(root, "content").hidden).toBe(true);
    expect(part(root, "footer").hidden).toBe(true);

    await setProps({ header: "Details" });
    await waitForChanges();
    expect(part(root, "header").hidden).toBe(false);
    expect(part(root, "title").textContent).toBe("Details");
    expect(part(root, "toggleButton")).toBeNull();
    expect(part(root, "icons").hidden).toBe(true);
    // a plain panel is no region
    expect(root.shadowRoot.querySelector(".any-panel-content-wrapper").hasAttribute("role")).toBe(false);
  });

  it("collapses and expands with the toggle button, with the ARIA of Accordion's headers", async () => {
    const { root, setProps, waitForChanges } = await render("<any-panel></any-panel>");
    await setProps({ header: "Details", toggleable: true });
    await waitForChanges();
    const changes: boolean[] = [];
    root.addEventListener("collapsedChange", (event: CustomEvent<boolean>) => changes.push(event.detail));
    const button = part(root, "toggleButton") as HTMLButtonElement;
    const wrapper = root.shadowRoot.querySelector(".any-panel-content-wrapper") as HTMLElement;
    const titleId = part(root, "title").id;
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(wrapper.id);
    expect(button.getAttribute("aria-labelledby")).toBe(titleId);
    expect(button.hasAttribute("aria-label")).toBe(false);
    expect(wrapper.getAttribute("role")).toBe("region");
    expect(wrapper.getAttribute("aria-labelledby")).toBe(titleId);
    expect(wrapper.hasAttribute("inert")).toBe(false);

    button.click();
    await waitForChanges();
    expect(root.collapsed).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(wrapper.hasAttribute("inert")).toBe(true);
    expect(part(root, "root").classList.contains("any-panel-collapsed")).toBe(true);

    await root.toggle();
    await waitForChanges();
    expect(root.collapsed).toBe(false);
    expect(changes).toEqual([true, false]);

    // setting the prop changes the state without an event
    await setProps({ collapsed: true });
    await waitForChanges();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(changes).toEqual([true, false]);
  });

  it("disabled locks the toggle button and toggle(), and collapsed needs toggleable", async () => {
    const { root, setProps, waitForChanges } = await render("<any-panel></any-panel>");
    await setProps({ header: "Details", toggleable: true, disabled: true });
    await waitForChanges();
    const changes: boolean[] = [];
    root.addEventListener("collapsedChange", (event: CustomEvent<boolean>) => changes.push(event.detail));
    const button = part(root, "toggleButton") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    button.click();
    await root.toggle();
    await waitForChanges();
    expect(root.collapsed).toBe(false);
    expect(changes).toEqual([]);

    // a collapsed panel that is not toggleable shows its content
    await setProps({ disabled: false, toggleable: false, collapsed: true });
    await waitForChanges();
    expect(part(root, "root").classList.contains("any-panel-collapsed")).toBe(false);
    expect(root.shadowRoot.querySelector(".any-panel-content-wrapper").hasAttribute("inert")).toBe(false);
    await root.toggle();
    expect(changes).toEqual([]);
  });

  it("names the toggle button by the translation without a title, or by toggleAriaLabel", async () => {
    const { root, setProps, waitForChanges } = await render("<any-panel></any-panel>");
    await setProps({ toggleable: true });
    await waitForChanges();
    const button = part(root, "toggleButton");
    expect(button.getAttribute("aria-label")).toBe("Toggle content");
    expect(button.hasAttribute("aria-labelledby")).toBe(false);
    await setProps({ toggleAriaLabel: "Show the filters" });
    await waitForChanges();
    expect(button.getAttribute("aria-label")).toBe("Show the filters");
  });

  it("follows the slotted header, icons, content and footer", async () => {
    const { root, waitForChanges } = await render("<any-panel></any-panel>");
    const add = (tag: string, slot: string | null, text = "") => {
      const element = document.createElement(tag);
      if (slot) element.setAttribute("slot", slot);
      element.textContent = text;
      root.append(element);
      return element;
    };
    add("h3", "header", "Slotted");
    const icon = add("button", "icons", "⋯");
    add("p", null, "Content");
    add("div", "footer", "Footer");
    await settle(waitForChanges);
    for (const name of ["header", "icons", "content", "footer"]) expect(part(root, name).hidden).toBe(false);
    icon.remove();
    await settle(waitForChanges);
    expect(part(root, "icons").hidden).toBe(true);
  });

  it("has Pass Through on every section and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-panel></any-panel>");
    const names = ["root", "header", "title", "icons", "toggleButton", "toggleIcon", "content", "footer"];
    await setProps({
      header: "Title",
      toggleable: true,
      styleClass: "extra",
      pt: Object.fromEntries(names.map((name) => [name, { class: `pt-${name}` }])),
      unstyled: true,
    });
    await waitForChanges();
    for (const name of names) expect(part(root, name).classList.contains(`pt-${name}`)).toBe(true);
    expect(part(root, "root").classList.contains("extra")).toBe(true);
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
