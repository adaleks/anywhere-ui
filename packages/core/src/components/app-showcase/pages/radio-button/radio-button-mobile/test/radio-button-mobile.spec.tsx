import { describe, it, expect, render } from "@stencil/vitest";
import "../radio-button-mobile";

describe("radio-button-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<radio-button-mobile></radio-button-mobile>");

    expect(root.tagName.toLowerCase()).toBe("radio-button-mobile");
  });
});
