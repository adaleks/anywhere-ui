import { describe, it, expect, render } from "@stencil/vitest";
import "../avatar-mobile";

describe("avatar-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<avatar-mobile></avatar-mobile>");

    expect(root.tagName.toLowerCase()).toBe("avatar-mobile");
  });
});
