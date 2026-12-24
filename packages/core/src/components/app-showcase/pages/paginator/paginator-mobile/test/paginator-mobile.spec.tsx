import { describe, it, expect, render } from "@stencil/vitest";
import "../paginator-mobile";

describe("paginator-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<paginator-mobile></paginator-mobile>");

    expect(root.tagName.toLowerCase()).toBe("paginator-mobile");
  });
});
