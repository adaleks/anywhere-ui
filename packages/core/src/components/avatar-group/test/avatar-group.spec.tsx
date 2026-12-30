import { describe, it, expect, render } from "@stencil/vitest";
import { afterEach } from "vitest";
import { config } from "../../../global/config";
import "../avatar-group";
import "../../avatar/avatar";

// attributes at construction break the spec renderer ($instanceValues$), so the
// avatars are appended and their props set after the group rendered
const renderGroup = async (count: number) => {
  const result = await render("<any-avatar-group></any-avatar-group>");
  for (let index = 0; index < count; index++) {
    const avatar = document.createElement("any-avatar") as HTMLAnyAvatarElement;
    Object.assign(avatar, { label: `A${index}`, size: "large", shape: "circle" });
    result.root.append(avatar);
  }
  await result.waitForChanges();
  await new Promise((resolve) => setTimeout(resolve));
  await result.waitForChanges();
  return result;
};

describe("any-avatar-group", () => {
  const translations = config.get("translations", {});

  afterEach(() => {
    config.set("translations", translations);
  });

  it("is a group of all its avatars without max", async () => {
    const { root, setProps, waitForChanges } = await renderGroup(5);
    const groupRoot = root.shadowRoot.querySelector('[part~="root"]');
    expect(groupRoot.getAttribute("role")).toBe("group");
    expect(groupRoot.hasAttribute("aria-label")).toBe(false);
    expect(root.shadowRoot.querySelector('[part~="overflow"]')).toBeNull();
    expect(root.shadowRoot.querySelector("style:not([sty-id])")?.textContent ?? "").not.toContain("display: none");
    await setProps({ ariaLabel: "Project members" });
    await waitForChanges();
    expect(groupRoot.getAttribute("aria-label")).toBe("Project members");
  });

  it("with max shows that many avatars and counts the rest with a +N avatar of the first one's size and shape", async () => {
    const { root, setProps, waitForChanges } = await renderGroup(5);
    await setProps({ max: 3 });
    await waitForChanges();
    const overflow = root.shadowRoot.querySelector('[part~="overflow"]') as any;
    expect(overflow.tagName.toLowerCase()).toBe("any-avatar");
    expect(overflow.label).toBe("+2");
    expect(overflow.ariaLabel).toBe("2 more");
    expect(overflow.size).toBe("large");
    expect(overflow.shape).toBe("circle");
    const styles = [...root.shadowRoot.querySelectorAll("style")].map((style) => style.textContent).join("\n");
    expect(styles).toContain("::slotted(any-avatar:nth-of-type(n + 4))");

    // max at or above the count, or not a whole number from 1: everything shows
    for (const max of [5, 9, 0, -1, "many"]) {
      await setProps({ max });
      await waitForChanges();
      expect(root.shadowRoot.querySelector('[part~="overflow"]')).toBeNull();
    }
  });

  it("names the +N avatar with the moreItems translation", async () => {
    config.set("translations", { ...translations, moreItems: "još {0}" });
    const { root, setProps, waitForChanges } = await renderGroup(4);
    await setProps({ max: 1 });
    await waitForChanges();
    expect((root.shadowRoot.querySelector('[part~="overflow"]') as any).ariaLabel).toBe("još 3");
  });

  it("an empty group renders no +N avatar", async () => {
    const { root, setProps, waitForChanges } = await render("<any-avatar-group></any-avatar-group>");
    await setProps({ max: 2 });
    await waitForChanges();
    expect(root.shadowRoot.querySelector('[part~="overflow"]')).toBeNull();
    expect(root.shadowRoot.querySelector('[part~="root"] slot')).not.toBeNull();
  });

  it("passes Pass Through to the root and the +N avatar, and unstyled to both", async () => {
    const { root, setProps, waitForChanges } = await renderGroup(3);
    await setProps({ max: 1, pt: { root: { class: "members" }, overflow: { class: "more", style: { color: "red" } } }, unstyled: true });
    await waitForChanges();
    expect(root.shadowRoot.querySelector('[part~="root"]').classList.contains("members")).toBe(true);
    const overflow = root.shadowRoot.querySelector('[part~="overflow"]') as any;
    expect(overflow.classList.contains("more")).toBe(true);
    expect(overflow.anyStyle).toEqual({ color: "red" });
    expect(overflow.unstyled).toBe(true);
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
