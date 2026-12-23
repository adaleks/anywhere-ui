import { describe, it, expect, render } from "@stencil/vitest";
import "../tab-view-mobile";

describe("tab-view-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<tab-view-mobile></tab-view-mobile>");

    expect(root.tagName.toLowerCase()).toBe("tab-view-mobile");
  });
});
