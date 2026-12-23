import { describe, it, expect, render } from "@stencil/vitest";
import "../breadcrumb-mobile";

describe("breadcrumb-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<breadcrumb-mobile></breadcrumb-mobile>");

    expect(root.tagName.toLowerCase()).toBe("breadcrumb-mobile");
  });
});
