import { describe, it, expect, render } from "@stencil/vitest";
import "../listbox";

describe("any-listbox", () => {
  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render("<any-listbox></any-listbox>");
    await setProps({
      options: [
        { label: "One", value: "one" },
        { label: "Two", value: "two" },
      ],
      pt: {
        root: { class: "pt-root" },
        list: { class: "pt-list" },
        item: { class: "pt-item" },
      },
    });

    expect(
      root.shadowRoot.querySelector('[part~="root"]').classList.contains(
        "pt-root"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="list"]').classList.contains(
        "pt-list"
      )
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="item"]').classList.contains(
        "pt-item"
      )
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render("<any-listbox></any-listbox>");
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});

describe("any-listbox ARIA listbox pattern", () => {
  const options = [
    { label: "Belgrade", value: "bg" },
    { label: "Novi Sad", value: "ns", disabled: true },
    { label: "Nis", value: "ni" },
    { label: "Subotica", value: "su" },
  ];

  const setup = async (props: any = {}) => {
    const result = await render("<any-listbox></any-listbox>");
    await result.setProps({ options, ...props });
    const list = result.root.shadowRoot.querySelector(".any-listbox-list-wrapper") as HTMLElement;
    const key = async (key: string) => {
      list.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, composed: true }));
      await result.waitForChanges();
    };
    const active = () => {
      const id = list.getAttribute("aria-activedescendant");
      return id ? result.root.shadowRoot.getElementById(id)?.getAttribute("aria-label") : null;
    };
    return { ...result, list, key, active };
  };

  it("exposes listbox and option roles", async () => {
    const { root, list, setProps } = await setup({ ariaLabel: "Cities" });
    expect(list.getAttribute("role")).toBe("listbox");
    expect(list.getAttribute("tabindex")).toBe("0");
    expect(list.getAttribute("aria-label")).toBe("Cities");
    expect(list.hasAttribute("aria-multiselectable")).toBe(false);
    const items = Array.from(root.shadowRoot.querySelectorAll(".any-listbox-item"));
    expect(items.map((item) => item.getAttribute("role"))).toEqual(["option", "option", "option", "option"]);
    expect(items[1].getAttribute("aria-disabled")).toBe("true");
    expect(items[1].classList.contains("any-disabled")).toBe(true);
    expect(new Set(items.map((item) => item.id)).size).toBe(4);
    // Options are reached through aria-activedescendant, not one tab stop each.
    expect(items.some((item) => item.hasAttribute("tabindex"))).toBe(false);

    await setProps({ multiple: true });
    expect(list.getAttribute("aria-multiselectable")).toBe("true");
    await setProps({ disabled: true });
    expect(list.getAttribute("tabindex")).toBe("-1");
    expect(list.getAttribute("aria-disabled")).toBe("true");
  });

  it("moves the active option with arrows, Home/End and type-ahead, skipping disabled options", async () => {
    const { list, key, active, waitForChanges } = await setup();
    list.dispatchEvent(new FocusEvent("focus"));
    await waitForChanges();
    expect(active()).toBe("Belgrade");
    await key("ArrowDown");
    expect(active()).toBe("Nis"); // Novi Sad is disabled
    await key("ArrowUp");
    expect(active()).toBe("Belgrade");
    await key("ArrowUp");
    expect(active()).toBe("Belgrade"); // stays on the first option
    await key("End");
    expect(active()).toBe("Subotica");
    await key("Home");
    expect(active()).toBe("Belgrade");
    await key("n");
    expect(active()).toBe("Nis"); // the disabled "Novi Sad" is not a match
    await new Promise((resolve) => setTimeout(resolve, 600)); // the typed text resets
    await key("s");
    await key("u");
    expect(active()).toBe("Subotica");
  });

  it("starts from the selected option and selects with Enter/Space", async () => {
    const { root, list, key, active, waitForChanges } = await setup({ value: "ni" });
    const values = [];
    root.addEventListener("valueChange", (event: CustomEvent) => values.push(event.detail.value));
    list.dispatchEvent(new FocusEvent("focus"));
    await waitForChanges();
    expect(active()).toBe("Nis");
    await key("ArrowDown");
    await key("Enter");
    expect((root as any).value).toBe("su");
    await key("Home");
    await key(" ");
    expect((root as any).value).toBe("bg");
    expect(values).toEqual(["su", "bg"]);
  });

  it("toggles options of a multiple selection with Space", async () => {
    const { root, list, key, waitForChanges } = await setup({ multiple: true, value: ["bg"] });
    list.dispatchEvent(new FocusEvent("focus"));
    await waitForChanges();
    await key("End");
    await key(" ");
    expect((root as any).value).toEqual(["bg", "su"]);
    await key("Home");
    await key(" ");
    expect((root as any).value).toEqual(["su"]);
  });

  it("selects nothing when disabled or readonly, and ignores disabled options", async () => {
    const { root, list, key, active, setProps, waitForChanges } = await setup();
    list.dispatchEvent(new FocusEvent("focus"));
    await waitForChanges();

    await setProps({ readonly: true });
    await key("ArrowDown");
    expect(active()).toBe("Nis"); // navigation still works when readonly
    await key("Enter");
    expect((root as any).value).toBe(null);

    await setProps({ readonly: false, disabled: true });
    await key("Home");
    expect(active()).toBe("Nis"); // no navigation when disabled
    await key("Enter");
    expect((root as any).value).toBe(null);

    await setProps({ disabled: false });
    (root.shadowRoot.querySelector('[aria-label="Novi Sad"]') as HTMLElement).click();
    await waitForChanges();
    expect((root as any).value).toBe(null);
  });

  it("numbers grouped options in display order", async () => {
    const { root, list, key, active, waitForChanges } = await setup({
      group: true,
      options: [
        { label: "Serbia", items: [{ label: "Belgrade", value: "bg" }, { label: "Nis", value: "ni" }] },
        { label: "Croatia", items: [{ label: "Zagreb", value: "zg" }] },
      ],
    });
    list.dispatchEvent(new FocusEvent("focus"));
    await waitForChanges();
    await key("End");
    expect(active()).toBe("Zagreb");
    const zagreb = root.shadowRoot.querySelector('[aria-label="Zagreb"]');
    const group = root.shadowRoot.getElementById(zagreb.getAttribute("aria-describedby"));
    expect(group.textContent).toBe("Croatia");
    expect(group.getAttribute("role")).toBe("presentation");
  });

  it("wires required, invalid and the helper text to the list (#395)", async () => {
    const { root, setProps } = await render("<any-listbox></any-listbox>");
    await setProps({ options: [{ label: "One", value: "one" }] });
    const list = () => root.shadowRoot.querySelector('[role="listbox"]');
    expect(list().hasAttribute("aria-invalid")).toBe(false);
    expect(list().hasAttribute("aria-describedby")).toBe(false);
    expect(root.shadowRoot.querySelector(".any-listbox-helper")).toBeNull();

    await setProps({ required: true, invalid: true, helperText: "Pick one", pt: { helper: { class: "pt-helper" } } });
    expect(list().getAttribute("aria-required")).toBe("true");
    expect(list().getAttribute("aria-invalid")).toBe("true");
    expect(root.shadowRoot.querySelector(".any-listbox").classList).toContain("any-invalid");
    const helper = root.shadowRoot.getElementById(list().getAttribute("aria-describedby"));
    expect(helper.textContent).toBe("Pick one");
    expect(helper.classList).toContain("any-invalid-helper");
    expect(helper.classList).toContain("pt-helper");
    expect(helper.getAttribute("part")).toContain("helper");

    await setProps({ invalid: false });
    expect(list().hasAttribute("aria-invalid")).toBe(false);
    expect(helper.classList).not.toContain("any-invalid-helper");
  });
});
