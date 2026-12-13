import { describe, it, expect, render } from "@stencil/vitest";
import "../progress-bar";

describe("any-progress-bar", () => {
  it("clamps the percentage and exposes ARIA values", async () => {
    const { root, setProps, waitForChanges } = await render("<any-progress-bar></any-progress-bar>");
    await setProps({ value: 150, max: 200, label: "Uploading" });
    await waitForChanges();
    const track = root.shadowRoot.querySelector<HTMLElement>(".any-progress-track");
    expect(track.getAttribute("aria-valuenow")).toBe("150");
    expect(root.shadowRoot.querySelector(".any-progress-value-text").textContent).toContain("75");
    await setProps({ mode: "indeterminate", striped: true, animated: true });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-progress-track").className).toContain("any-progress-striped");
    expect(root.shadowRoot.querySelector(".any-progress-track").className).toContain("any-progress-animated");
    await setProps({ mode: "indeterminate" });
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-progress-indeterminate")).toBeTruthy();
    expect(root.shadowRoot.querySelector(".any-progress-value-text")).toBeNull();
  });
});
