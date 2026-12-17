import { describe, it, expect, render } from "@stencil/vitest";
import "../dropdown-mobile";

describe("dropdown-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<dropdown-mobile></dropdown-mobile>");

    expect(root.tagName.toLowerCase()).toBe("dropdown-mobile");
  });
});
