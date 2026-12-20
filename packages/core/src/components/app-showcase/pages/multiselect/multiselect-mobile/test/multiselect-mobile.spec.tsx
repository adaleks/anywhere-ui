import { describe, it, expect, render } from "@stencil/vitest";
import "../multiselect-mobile";

describe("multiselect-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<multiselect-mobile></multiselect-mobile>");

    expect(root.tagName.toLowerCase()).toBe("multiselect-mobile");
  });
});
