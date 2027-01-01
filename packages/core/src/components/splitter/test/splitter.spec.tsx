import { describe, it, expect, render, beforeEach, afterEach } from "@stencil/vitest";
import "../splitter";
import "../splitter-panel";

const PANELS = `<any-splitter-panel>One</any-splitter-panel><any-splitter-panel>Two</any-splitter-panel>`;

const settle = async (waitForChanges: () => Promise<void>) => {
  await waitForChanges();
  await new Promise((resolve) => setTimeout(resolve));
  await waitForChanges();
};

const panels = (root: HTMLElement) => Array.from(root.querySelectorAll("any-splitter-panel")) as HTMLAnySplitterPanelElement[];
const gutter = (panel: HTMLElement) => panel.shadowRoot.querySelector('[part~="gutter"]') as HTMLElement;
const grow = (root: HTMLElement) => panels(root).map((panel) => Number(panel.style.flexGrow));
const press = (target: HTMLElement, key: string) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, composed: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};

describe("any-splitter", () => {
  // the spec environment has no localStorage
  const previous = Object.getOwnPropertyDescriptor(window, "localStorage");
  let stored: Map<string, string>;

  beforeEach(() => {
    stored = new Map();
    const storage = {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => void stored.set(key, value),
      removeItem: (key: string) => void stored.delete(key),
    };
    Object.defineProperty(window, "localStorage", { configurable: true, value: storage });
  });

  afterEach(() => {
    if (previous) Object.defineProperty(window, "localStorage", previous);
    else delete (window as any).localStorage;
  });

  it("is left out without panels and gives each panel but the last a gutter", async () => {
    const { root, waitForChanges } = await render("<any-splitter></any-splitter>");
    const element = root.shadowRoot.querySelector('[part~="root"]') as HTMLElement;
    expect(element.hidden).toBe(true);

    root.innerHTML = PANELS;
    const slotchange = document.createEvent("Event");
    slotchange.initEvent("slotchange", true, false);
    root.shadowRoot.querySelector("slot").dispatchEvent(slotchange);
    await settle(waitForChanges);
    expect(element.hidden).toBe(false);
    expect(panels(root).map((panel) => !!gutter(panel))).toEqual([true, false]);
    expect(grow(root)).toEqual([50, 50]);
  });

  it("the gutter is a named separator with the size of its panel as the value", async () => {
    const { root, waitForChanges } = await render(`<any-splitter>${PANELS}</any-splitter>`);
    const [first, second] = panels(root);
    first.size = 30;
    first.minSize = 10;
    second.minSize = 20;
    await settle(waitForChanges);
    const separator = gutter(first);
    const attribute = (name: string) => separator.getAttribute(name);
    expect(attribute("role")).toBe("separator");
    expect(attribute("tabindex")).toBe("0");
    expect(attribute("aria-orientation")).toBe("vertical");
    expect([attribute("aria-valuemin"), attribute("aria-valuenow"), attribute("aria-valuemax")]).toEqual(["10", "30", "80"]);
    expect(attribute("aria-label")).toBe("Resize panel 1");
    expect(first.shadowRoot.getElementById(attribute("aria-controls"))).toBe(first.shadowRoot.querySelector('[part~="panel"]'));

    first.gutterAriaLabel = "Resize the file list";
    await settle(waitForChanges);
    expect(attribute("aria-label")).toBe("Resize the file list");
  });

  it("the arrow keys, Home and End resize, emit start and end, and keep to the limits", async () => {
    const { root, waitForChanges } = await render(`<any-splitter>${PANELS}</any-splitter>`);
    const [first, second] = panels(root);
    first.minSize = 20;
    second.minSize = 30;
    await settle(waitForChanges);
    const events: [string, number[]][] = [];
    for (const name of ["aOnResizeStart", "aOnResizeEnd"]) {
      root.addEventListener(name, (event: CustomEvent) => events.push([name, event.detail.sizes]));
    }
    expect(press(gutter(first), "ArrowRight").defaultPrevented).toBe(true);
    await settle(waitForChanges);
    expect(grow(root)).toEqual([55, 45]);
    expect(events).toEqual([
      ["aOnResizeStart", [50, 50]],
      ["aOnResizeEnd", [55, 45]],
    ]);
    press(gutter(first), "Home");
    await settle(waitForChanges);
    expect(grow(root)).toEqual([20, 80]);
    press(gutter(first), "End");
    await settle(waitForChanges);
    expect(grow(root)).toEqual([70, 30]);
    expect(events.length).toBe(6);
    // at the limit nothing moves and nothing is reported, the other axis is the page's
    press(gutter(first), "ArrowRight");
    expect(press(gutter(first), "ArrowDown").defaultPrevented).toBe(false);
    expect(events.length).toBe(6);
  });

  it("disabled blocks the keys and takes the gutter out of the tab order", async () => {
    const { root, setProps, waitForChanges } = await render(`<any-splitter>${PANELS}</any-splitter>`);
    await setProps({ disabled: true });
    await settle(waitForChanges);
    const separator = gutter(panels(root)[0]);
    expect(separator.hasAttribute("tabindex")).toBe(false);
    expect(separator.getAttribute("aria-disabled")).toBe("true");
    expect(press(separator, "ArrowRight").defaultPrevented).toBe(false);
    await settle(waitForChanges);
    expect(grow(root)).toEqual([50, 50]);
  });

  it("a new size applies, the same size again keeps what the user chose", async () => {
    const { root, waitForChanges } = await render(`<any-splitter>${PANELS}</any-splitter>`);
    const [first] = panels(root);
    first.size = 30;
    await settle(waitForChanges);
    press(gutter(first), "ArrowRight");
    await settle(waitForChanges);
    expect(grow(root)).toEqual([35, 65]);
    // React sets every prop again on every render
    first.size = 30;
    await settle(waitForChanges);
    expect(grow(root)).toEqual([35, 65]);
    first.size = 60;
    await settle(waitForChanges);
    expect(grow(root)).toEqual([60, 40]);
  });

  it("stateKey saves and restores the sizes, ignores a broken entry, and resetSizes() forgets them", async () => {
    stored.set("split", "[25,75]");
    const { root, setProps, waitForChanges } = await render<HTMLAnySplitterElement>(`<any-splitter>${PANELS}</any-splitter>`);
    await setProps({ stateKey: "split" });
    await settle(waitForChanges);
    expect(grow(root)).toEqual([25, 75]);
    press(gutter(panels(root)[0]), "ArrowRight");
    await settle(waitForChanges);
    expect(stored.get("split")).toBe("[30,70]");

    await root.resetSizes();
    await settle(waitForChanges);
    expect(stored.has("split")).toBe(false);
    expect(grow(root)).toEqual([50, 50]);

    for (const broken of ["nonsense", "[10]", '["a", 50]', "{}", "[-5, 105]"]) {
      stored.set("broken", broken);
      await setProps({ stateKey: null });
      await setProps({ stateKey: "broken" });
      await settle(waitForChanges);
      expect(grow(root)).toEqual([50, 50]);
    }
  });

  it("a nested splitter keeps its own panels, and the outer gutter ignores its keys", async () => {
    const { root, waitForChanges } = await render(
      `<any-splitter><any-splitter-panel></any-splitter-panel><any-splitter-panel><any-splitter id="inner">${PANELS}</any-splitter></any-splitter-panel></any-splitter>`,
    );
    const inner = root.querySelector("#inner") as HTMLAnySplitterElement;
    const outer = Array.from(root.children) as HTMLAnySplitterPanelElement[];
    outer[0].size = 40;
    inner.layout = "vertical";
    await settle(waitForChanges);
    expect(inner.classList.contains("any-splitter-nested")).toBe(true);
    press(gutter(panels(inner)[0]), "ArrowDown");
    await settle(waitForChanges);
    expect(grow(inner)).toEqual([55, 45]);
    expect(outer.map((panel) => Number(panel.style.flexGrow))).toEqual([40, 60]);
  });
});
