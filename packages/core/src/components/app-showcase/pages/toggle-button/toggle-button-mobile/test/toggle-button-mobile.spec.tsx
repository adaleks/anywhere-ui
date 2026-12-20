import { describe, it, expect, render } from "@stencil/vitest";
import "../toggle-button-mobile";

describe("toggle-button-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<toggle-button-mobile></toggle-button-mobile>");

    expect(root.tagName.toLowerCase()).toBe("toggle-button-mobile");
  });
});
