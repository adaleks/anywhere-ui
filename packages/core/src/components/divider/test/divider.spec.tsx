import { describe, it, expect, render } from "@stencil/vitest";
import "../divider";

const part = (root: HTMLElement, name: string) => root.shadowRoot.querySelector(`[part~="${name}"]`) as HTMLElement;

describe("any-divider", () => {
  it("is a horizontal separator with one line and no name without content", async () => {
    const { root } = await render("<any-divider></any-divider>");
    const separator = part(root, "root");
    expect(separator.getAttribute("role")).toBe("separator");
    expect(separator.getAttribute("aria-orientation")).toBe("horizontal");
    expect(separator.hasAttribute("aria-label")).toBe(false);
    expect(separator.hasAttribute("tabindex")).toBe(false);
    expect(separator.classList.contains("any-divider-has-content")).toBe(false);
    expect(separator.classList.contains("any-divider-solid")).toBe(true);
    expect(root.shadowRoot.querySelectorAll('[part~="line"]')).toHaveLength(2);
    expect(root.classList.contains("any-divider-horizontal")).toBe(true);
  });

  it("is named by the text of its content, unless ariaLabel says otherwise", async () => {
    const { root, setProps, waitForChanges } = await render("<any-divider></any-divider>");
    const span = document.createElement("span");
    span.textContent = "  Or continue   with  ";
    root.append(span);
    await waitForChanges();
    await new Promise((resolve) => setTimeout(resolve));
    await waitForChanges();
    const separator = part(root, "root");
    expect(separator.getAttribute("aria-label")).toBe("Or continue with");
    expect(separator.classList.contains("any-divider-has-content")).toBe(true);
    expect(part(root, "content").querySelector("slot")).not.toBeNull();

    // text changed in place: no slotchange, the observer catches it
    span.firstChild.textContent = "Or sign in with";
    await new Promise((resolve) => setTimeout(resolve));
    await waitForChanges();
    expect(separator.getAttribute("aria-label")).toBe("Or sign in with");

    await setProps({ ariaLabel: "Other sign-in options" });
    await waitForChanges();
    expect(separator.getAttribute("aria-label")).toBe("Other sign-in options");

    // without content the divider is a plain line again
    await setProps({ ariaLabel: null });
    span.remove();
    await new Promise((resolve) => setTimeout(resolve));
    await waitForChanges();
    expect(separator.hasAttribute("aria-label")).toBe(false);
    expect(separator.classList.contains("any-divider-has-content")).toBe(false);
  });

  it("places the content per layout and falls back for an align of the other layout", async () => {
    const { root, setProps, waitForChanges } = await render("<any-divider></any-divider>");
    const position = () =>
      ["start", "center", "end"].find((name) => part(root, "root").classList.contains(`any-divider-${name}`));
    expect(position()).toBe("start");
    for (const [align, expected] of [
      ["center", "center"],
      ["right", "end"],
      ["left", "start"],
      ["bottom", "start"],
    ]) {
      await setProps({ align });
      await waitForChanges();
      expect(position()).toBe(expected);
    }

    await setProps({ layout: "vertical", align: null });
    await waitForChanges();
    expect(part(root, "root").getAttribute("aria-orientation")).toBe("vertical");
    expect(root.classList.contains("any-divider-vertical")).toBe(true);
    expect(position()).toBe("center");
    for (const [align, expected] of [
      ["top", "start"],
      ["bottom", "end"],
      ["right", "center"],
    ]) {
      await setProps({ align });
      await waitForChanges();
      expect(position()).toBe(expected);
    }
  });

  it("takes solid, dashed and dotted lines and falls back to solid", async () => {
    const { root, setProps, waitForChanges } = await render("<any-divider></any-divider>");
    for (const [type, expected] of [
      ["dashed", "dashed"],
      ["dotted", "dotted"],
      ["wavy", "solid"],
    ]) {
      await setProps({ type });
      await waitForChanges();
      expect(part(root, "root").classList.contains(`any-divider-${expected}`)).toBe(true);
    }
  });

  it("has Pass Through on every section and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-divider></any-divider>");
    await setProps({
      styleClass: "extra",
      pt: { root: { class: "custom-root" }, line: { class: "custom-line" }, content: { "data-x": "1" } },
      unstyled: true,
    });
    await waitForChanges();
    expect(part(root, "root").classList.contains("custom-root")).toBe(true);
    expect(part(root, "root").classList.contains("extra")).toBe(true);
    expect([...root.shadowRoot.querySelectorAll('[part~="line"]')].every((line) => line.classList.contains("custom-line"))).toBe(true);
    expect(part(root, "content").getAttribute("data-x")).toBe("1");
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
