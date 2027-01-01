import { describe, it, expect, render } from "@stencil/vitest";
import "../card-mobile";

describe("card-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<card-mobile></card-mobile>");

    expect(root.tagName.toLowerCase()).toBe("card-mobile");
  });
});
