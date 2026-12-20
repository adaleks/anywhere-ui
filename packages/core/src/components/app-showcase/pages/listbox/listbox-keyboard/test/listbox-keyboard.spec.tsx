import { describe, it, expect, render } from "@stencil/vitest";
import "../listbox-keyboard";

describe("listbox-keyboard", () => {
  it("renders", async () => {
    const { root } = await render("<listbox-keyboard></listbox-keyboard>");

    expect(root.tagName.toLowerCase()).toBe("listbox-keyboard");
  });
});
