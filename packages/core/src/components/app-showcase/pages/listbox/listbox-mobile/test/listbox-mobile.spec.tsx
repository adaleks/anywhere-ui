import { describe, it, expect, render } from "@stencil/vitest";
import "../listbox-mobile";

describe("listbox-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<listbox-mobile></listbox-mobile>");

    expect(root.tagName.toLowerCase()).toBe("listbox-mobile");
  });
});
