import { afterEach, describe, it, expect, render } from "@stencil/vitest";
import { toast } from "../../../utils/toast";
import "../toast";

const message = (root: any) =>
  root.shadowRoot.querySelector(".any-toast-message") as HTMLElement | null;

describe("any-toast", () => {
  afterEach(() => toast.clear());

  it("renders messages from the shared toast store", async () => {
    const { root, waitForChanges } = await render("<any-toast></any-toast>");
    toast.show({
      summary: "Saved",
      detail: "Your changes were saved.",
      severity: "success",
      life: 0,
    });
    await waitForChanges();

    expect(message(root)).not.toBeNull();
    expect(
      root.shadowRoot.querySelector(".any-toast-summary").textContent
    ).toBe("Saved");
    expect(
      root.shadowRoot.querySelector(".any-toast-detail").textContent
    ).toBe("Your changes were saved.");
    expect(message(root).classList.contains("any-toast-success")).toBe(true);
  });

  it("removes a message from the close button", async () => {
    const { root, waitForChanges } = await render("<any-toast></any-toast>");
    toast.show({ summary: "Dismiss me", life: 0 });
    await waitForChanges();

    (root.shadowRoot.querySelector(".any-toast-close") as HTMLButtonElement).click();
    await waitForChanges();
    expect(message(root)).toBeNull();
  });

  it("applies position, pt classes and unstyled mode", async () => {
    const { root, setProps } = await render("<any-toast></any-toast>");
    await setProps({
      position: "bottom-left",
      unstyled: true,
      pt: { container: { class: "pt-container" }, message: { class: "pt-message" } },
    });

    expect(
      root.shadowRoot
        .querySelector(".any-toast-container")
        .classList.contains("any-toast-container-bottom-left")
    ).toBe(true);
    expect(
      root.shadowRoot
        .querySelector(".any-toast-container")
        .classList.contains("pt-container")
    ).toBe(true);
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
