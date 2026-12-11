import { describe, it, expect, render } from "@stencil/vitest";
import "../breadcrumb";

describe("any-breadcrumb", () => {
  it("renders labels, separators and the current item", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-breadcrumb></any-breadcrumb>"
    );
    await setProps({
      items: [
        { label: "Home", url: "/" },
        { label: "Products", url: "/products" },
        { label: "Current" },
      ],
    });
    await waitForChanges();

    expect(
      root.shadowRoot.querySelectorAll(".any-breadcrumb-item").length
    ).toBe(3);
    expect(
      root.shadowRoot.querySelectorAll(".any-breadcrumb-separator").length
    ).toBe(2);
    const items = root.shadowRoot.querySelectorAll(".any-breadcrumb-item");
    expect(items[2].getAttribute("aria-current")).toBe("page");
    expect(
      root.shadowRoot.querySelectorAll(".any-breadcrumb-link").length
    ).toBe(3);
  });

  it("emits the selected item", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-breadcrumb></any-breadcrumb>"
    );
    await setProps({
      items: [{ label: "Home", url: "/" }, { label: "Current" }],
    });
    await waitForChanges();

    const selected: any[] = [];
    root.addEventListener("aOnItemSelect", (event: CustomEvent) => {
      selected.push(event.detail.item);
    });

    (root.shadowRoot.querySelector(".any-breadcrumb-link") as HTMLElement).click();
    await waitForChanges();
    expect(selected[0].label).toBe("Home");
  });

  it("applies pt classes and unstyled mode", async () => {
    const { root, setProps } = await render("<any-breadcrumb></any-breadcrumb>");
    await setProps({
      items: [{ label: "One" }],
      unstyled: true,
      pt: { list: { class: "pt-list" }, separator: { class: "pt-sep" } },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(
      root.shadowRoot
        .querySelector(".any-breadcrumb-list")
        .classList.contains("pt-list")
    ).toBe(true);
  });
});
