import { describe, it, expect, render } from "@stencil/vitest";
import "../checkbox-mobile";

describe("checkbox-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<checkbox-mobile></checkbox-mobile>");

    expect(root.tagName.toLowerCase()).toBe("checkbox-mobile");
  });
});
