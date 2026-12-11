import { describe, it, expect, render } from "@stencil/vitest";
import "../menu";

describe("any-menu", () => {
  const items = [
    { label: "New", icon: "fa-solid:plus" },
    { separator: true },
    {
      label: "Open recent",
      items: [
        { label: "Project A" },
        { label: "Project B", disabled: true },
      ],
    },
    { label: "Disabled", disabled: true },
  ];

  it("renders items and separators", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-menu></any-menu>"
    );
    await setProps({ items });
    await waitForChanges();

    const buttons = root.shadowRoot.querySelectorAll("button.any-menu-item");
    expect(buttons.length).toBe(3);
    expect(root.shadowRoot.querySelector('[role="separator"]')).not.toBeNull();
    expect((buttons[2] as HTMLButtonElement).disabled).toBe(true);
  });

  it("opens a submenu and emits the selected item", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-menu></any-menu>"
    );
    await setProps({ items });
    await waitForChanges();

    const selected: any[] = [];
    root.addEventListener("aOnItemSelect", (event: CustomEvent) => {
      selected.push(event.detail.item);
    });

    const submenuTrigger = root.shadowRoot.querySelectorAll(
      "button.any-menu-item"
    )[1] as HTMLButtonElement;
    submenuTrigger.click();
    await waitForChanges();
    expect(
      root.shadowRoot.querySelector(".any-menu-submenu")
    ).not.toBeNull();

    const firstSubmenuItem = root.shadowRoot.querySelector(
      ".any-menu-submenu button.any-menu-item"
    ) as HTMLButtonElement;
    firstSubmenuItem.click();
    await waitForChanges();

    expect(selected).toHaveLength(1);
    expect(selected[0].label).toBe("Project A");
    expect(root.shadowRoot.querySelector(".any-menu-submenu")).toBeNull();
  });

  it("applies pt classes and unstyled mode", async () => {
    const { root, setProps } = await render("<any-menu></any-menu>");
    await setProps({
      items: [{ label: "One" }],
      unstyled: true,
      pt: { list: { class: "pt-list" }, itemLink: { class: "pt-link" } },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(
      root.shadowRoot.querySelector(".any-menu-list").classList.contains(
        "pt-list"
      )
    ).toBe(true);
    expect(
      root.shadowRoot
        .querySelector("button.any-menu-item")
        .classList.contains("pt-link")
    ).toBe(true);
  });
});
