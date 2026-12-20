import { describe, it, expect, render } from "@stencil/vitest";
import "../date-picker-mobile";

describe("date-picker-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<date-picker-mobile></date-picker-mobile>");

    expect(root.tagName.toLowerCase()).toBe("date-picker-mobile");
  });
});
