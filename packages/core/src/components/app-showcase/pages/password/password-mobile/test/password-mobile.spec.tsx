import { describe, it, expect, render } from "@stencil/vitest";
import "../password-mobile";

describe("password-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<password-mobile></password-mobile>");

    expect(root.tagName.toLowerCase()).toBe("password-mobile");
  });
});
