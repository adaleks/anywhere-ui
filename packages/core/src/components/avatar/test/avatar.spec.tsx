import { describe, it, expect, render } from "@stencil/vitest";
import "../avatar";

const part = (root: HTMLElement, name: string) => root.shadowRoot.querySelector(`[part~="${name}"]`) as HTMLElement;

describe("any-avatar", () => {
  it("shows the image first, then the label, then the icon", async () => {
    const { root, setProps, waitForChanges } = await render("<any-avatar></any-avatar>");
    await setProps({ image: "/assets/jane.png", label: "JD", icon: "fa-solid:user" });
    await waitForChanges();
    expect(part(root, "image").getAttribute("src")).toBe("/assets/jane.png");
    expect(part(root, "label")).toBeNull();
    expect(part(root, "icon")).toBeNull();

    await setProps({ image: null });
    await waitForChanges();
    expect(part(root, "image")).toBeNull();
    expect(part(root, "label").textContent).toBe("JD");
    expect(part(root, "icon")).toBeNull();

    await setProps({ label: null });
    await waitForChanges();
    expect(part(root, "label")).toBeNull();
    expect(part(root, "icon").getAttribute("aria-hidden")).toBe("true");
  });

  it("falls back to the label when the image fails, once per image, and tries a new image again", async () => {
    const { root, setProps, waitForChanges } = await render("<any-avatar></any-avatar>");
    await setProps({ image: "/broken.png", label: "JD" });
    await waitForChanges();
    const errors: any[] = [];
    root.addEventListener("aOnImageError", (event: CustomEvent) => errors.push(event.detail));

    const image = part(root, "image");
    const error = image.ownerDocument.createEvent("Event");
    error.initEvent("error", false, false);
    image.dispatchEvent(error);
    await waitForChanges();
    expect(errors.map((detail) => detail.image)).toEqual(["/broken.png"]);
    expect(part(root, "image")).toBeNull();
    expect(part(root, "label").textContent).toBe("JD");

    await setProps({ image: "/other.png" });
    await waitForChanges();
    expect(part(root, "image").getAttribute("src")).toBe("/other.png");
  });

  it("is one image named by ariaLabel, the shown image's alt or the label, and decorative without a name", async () => {
    const { root, setProps, waitForChanges } = await render("<any-avatar></any-avatar>");
    const avatar = () => part(root, "root");

    // empty: nothing to name, hidden from assistive technology
    expect(avatar().hasAttribute("role")).toBe(false);
    expect(avatar().getAttribute("aria-hidden")).toBe("true");

    await setProps({ label: "JD" });
    await waitForChanges();
    expect(avatar().getAttribute("role")).toBe("img");
    expect(avatar().getAttribute("aria-label")).toBe("JD");
    expect(avatar().hasAttribute("aria-hidden")).toBe(false);
    expect(part(root, "label").getAttribute("aria-hidden")).toBe("true");

    await setProps({ image: "/jane.png", imageAlt: "Jane Doe" });
    await waitForChanges();
    expect(avatar().getAttribute("aria-label")).toBe("Jane Doe");
    // the root carries the name, so the image itself is not announced a second time
    expect(part(root, "image").getAttribute("alt")).toBe("");

    await setProps({ ariaLabel: "Jane Doe, online" });
    await waitForChanges();
    expect(avatar().getAttribute("aria-label")).toBe("Jane Doe, online");
    expect(avatar().hasAttribute("tabindex")).toBe(false);
  });

  it("takes the known sizes and shapes and falls back to normal and square", async () => {
    const { root, setProps, waitForChanges } = await render("<any-avatar></any-avatar>");
    await setProps({ label: "A" });
    await waitForChanges();
    expect(root.classList.contains("any-avatar-normal")).toBe(true);
    expect(root.classList.contains("any-avatar-square")).toBe(true);
    await setProps({ size: "xlarge", shape: "circle" });
    await waitForChanges();
    expect(root.classList.contains("any-avatar-xlarge")).toBe(true);
    expect(root.classList.contains("any-avatar-circle")).toBe(true);
    await setProps({ size: "huge", shape: "star" });
    await waitForChanges();
    expect(root.classList.contains("any-avatar-normal")).toBe(true);
    expect(root.classList.contains("any-avatar-square")).toBe(true);
  });

  it("has a badge slot, Pass Through and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-avatar></any-avatar>");
    expect(part(root, "badge").querySelector('slot[name="badge"]')).not.toBeNull();
    await setProps({ label: "A", pt: { root: { class: "custom-root", "data-x": "1" }, label: { class: "custom-label" } }, styleClass: "extra" });
    await waitForChanges();
    expect(part(root, "root").classList.contains("custom-root")).toBe(true);
    expect(part(root, "root").classList.contains("extra")).toBe(true);
    expect(part(root, "root").getAttribute("data-x")).toBe("1");
    expect(part(root, "label").classList.contains("custom-label")).toBe(true);
    await setProps({ unstyled: true });
    await waitForChanges();
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
