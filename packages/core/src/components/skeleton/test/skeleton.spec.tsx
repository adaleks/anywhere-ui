import { describe, it, expect, render } from "@stencil/vitest";
import "../skeleton";

describe("any-skeleton", () => {
  it("renders shape, animation and custom size", async () => {
    const { root, setProps, waitForChanges } = await render("<any-skeleton></any-skeleton>");
    await setProps({ shape: "circle", width: "3rem", animation: "shimmer" });
    await waitForChanges();
    const shape = root.shadowRoot.querySelector<HTMLElement>(".any-skeleton");
    expect(shape.className).toContain("any-skeleton-circle");
    expect(shape.className).toContain("any-skeleton-shimmer");
    expect(shape.style.width).toBe("3rem");
    expect(shape.style.height).toBe("3rem");
  });
});
