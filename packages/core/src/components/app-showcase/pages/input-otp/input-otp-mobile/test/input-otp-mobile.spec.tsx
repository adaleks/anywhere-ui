import { describe, it, expect, render } from "@stencil/vitest";
import "../input-otp-mobile";

describe("input-otp-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<input-otp-mobile></input-otp-mobile>");

    expect(root.tagName.toLowerCase()).toBe("input-otp-mobile");
  });
});
