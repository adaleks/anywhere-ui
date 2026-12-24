import { describe, it, expect, render } from "@stencil/vitest";
import "../data-table-mobile";

describe("data-table-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<data-table-mobile></data-table-mobile>");

    expect(root.tagName.toLowerCase()).toBe("data-table-mobile");
  });
});
