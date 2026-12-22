import { describe, it, expect, render } from "@stencil/vitest";
import "../contextmenu-mobile";

describe("contextmenu-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<contextmenu-mobile></contextmenu-mobile>");

    expect(root.tagName.toLowerCase()).toBe("contextmenu-mobile");
  });
});
