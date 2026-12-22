import { describe, it, expect, render } from "@stencil/vitest";
import "../popover-mobile";

describe("popover-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<popover-mobile></popover-mobile>");

    expect(root.tagName.toLowerCase()).toBe("popover-mobile");
  });
});
