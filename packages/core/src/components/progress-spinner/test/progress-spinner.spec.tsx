import { describe, it, expect, render } from "@stencil/vitest";
import { afterEach } from "vitest";
import { config } from "../../../global/config";
import "../progress-spinner";

describe("any-progress-spinner", () => {
  const translations = config.get("translations", {});

  afterEach(() => {
    config.set("translations", translations);
  });

  it("renders a busy progressbar named Loading by default", async () => {
    const { root } = await render("<any-progress-spinner></any-progress-spinner>");
    const spinner = root.shadowRoot.querySelector('[part~="root"]');
    expect(spinner.getAttribute("role")).toBe("progressbar");
    expect(spinner.getAttribute("aria-busy")).toBe("true");
    expect(spinner.getAttribute("aria-label")).toBe("Loading");
    expect(spinner.hasAttribute("aria-valuenow")).toBe(false);
    expect(spinner.hasAttribute("tabindex")).toBe(false);
    expect(root.shadowRoot.querySelector('[part~="svg"]').getAttribute("aria-hidden")).toBe("true");
    expect(root.shadowRoot.querySelector('[part~="track"]')).not.toBeNull();
    expect(root.shadowRoot.querySelector('[part~="circle"]').getAttribute("stroke-width")).toBe("4");
    // the default label stays out of the prop, so a later translation still applies
    expect(root.ariaLabel).toBeNull();
  });

  it("is named by ariaLabel, then by the loading translation", async () => {
    config.set("translations", { ...translations, loading: "Učitavanje" });
    const { root, setProps, waitForChanges } = await render("<any-progress-spinner></any-progress-spinner>");
    const label = () => root.shadowRoot.querySelector('[part~="root"]').getAttribute("aria-label");
    expect(label()).toBe("Učitavanje");
    await setProps({ ariaLabel: "Loading the orders" });
    await waitForChanges();
    expect(label()).toBe("Loading the orders");
  });

  it("keeps strokeWidth inside the view box", async () => {
    const { root, setProps, waitForChanges } = await render("<any-progress-spinner></any-progress-spinner>");
    const widths = () =>
      [...root.shadowRoot.querySelectorAll("circle")].map((circle) => circle.getAttribute("stroke-width"));
    for (const [value, expected] of [
      [8, "8"],
      [0, "0.5"],
      [-3, "0.5"],
      [60, "20"],
      ["thick", "4"],
    ]) {
      await setProps({ strokeWidth: value });
      await waitForChanges();
      expect(widths()).toEqual([expected, expected]);
    }
  });

  it("takes a CSS time as the animation duration and ignores anything else", async () => {
    const { root, setProps, waitForChanges } = await render("<any-progress-spinner></any-progress-spinner>");
    const duration = () =>
      (root.shadowRoot.querySelector('[part~="root"]') as HTMLElement).style.getPropertyValue("--progressSpinnerDuration");
    expect(duration()).toBe("2s");
    for (const [value, expected] of [
      ["800ms", "800ms"],
      [" 1.5s ", "1.5s"],
      ["fast", "2s"],
      ["1s; color: red", "2s"],
      ["", "2s"],
    ]) {
      await setProps({ animationDuration: value });
      await waitForChanges();
      expect(duration()).toBe(expected);
    }
  });

  it("applies anyStyle, styleClass and pass through options", async () => {
    const { root, setProps, waitForChanges } = await render("<any-progress-spinner></any-progress-spinner>");
    await setProps({
      anyStyle: { "--progressSpinnerSize": "4rem" },
      styleClass: "my-spinner",
      pt: {
        root: { class: "pt-root" },
        svg: { class: "pt-svg" },
        track: { class: "pt-track" },
        circle: { class: "pt-circle", "data-testid": "arc" },
      },
    });
    await waitForChanges();
    const spinner = root.shadowRoot.querySelector('[part~="root"]') as HTMLElement;
    expect(spinner.classList.contains("my-spinner")).toBe(true);
    expect(spinner.classList.contains("pt-root")).toBe(true);
    expect(spinner.style.getPropertyValue("--progressSpinnerSize")).toBe("4rem");
    expect(spinner.style.getPropertyValue("--progressSpinnerDuration")).toBe("2s");
    expect(root.shadowRoot.querySelector('[part~="svg"]').classList.contains("pt-svg")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="track"]').classList.contains("pt-track")).toBe(true);
    const circle = root.shadowRoot.querySelector('[part~="circle"]');
    expect(circle.classList.contains("pt-circle")).toBe(true);
    expect(circle.getAttribute("data-testid")).toBe("arc");
  });

  it("marks the host unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-progress-spinner></any-progress-spinner>");
    expect(root.classList.contains("any-unstyled")).toBe(false);
    await setProps({ unstyled: true });
    await waitForChanges();
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
