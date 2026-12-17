import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

const markup = (inner: string) => `
  <link rel="stylesheet" href="/build/anywhere-ui.css">
  ${inner}
`;

// Measures the parts that read the mobile tokens (any-input-text is scoped, not shadow).
const measure = (page: any, scope = "body") =>
  page.evaluate((selector: string) => {
    const root = document.querySelector(selector)!;
    const input = root.querySelector("any-input-text")!.querySelector("input")!;
    const button = root.querySelector("any-button")!.shadowRoot!.querySelector("button")!;
    const box = root.querySelector("any-checkbox")!.shadowRoot!.querySelector(".any-checkbox-box")!;
    const inputStyle = getComputedStyle(input);
    return {
      inputHeight: Math.round(input.getBoundingClientRect().height),
      inputPaddingTop: inputStyle.paddingTop,
      inputFontSize: inputStyle.fontSize,
      buttonHeight: Math.round(button.getBoundingClientRect().height),
      buttonPaddingLeft: getComputedStyle(button).paddingLeft,
      boxWidth: Math.round(box.getBoundingClientRect().width),
    };
  }, scope);

const controls = `
  <any-input-text placeholder="Name"></any-input-text>
  <any-button label="Save"></any-button>
  <any-checkbox label="Remember me"></any-checkbox>
`;

const hydrated = async (page: any) => {
  for (const tag of ["any-input-text", "any-button", "any-checkbox"]) {
    await expect(page.locator(tag).first()).toHaveClass(/hydrated/);
  }
};

test.describe("mobile tokens", () => {
  test("switch inputs, buttons and checkboxes to touch sizes", async ({ page }) => {
    await page.setContent(markup(controls));
    await hydrated(page);
    const desktop = await measure(page);
    expect(desktop.inputPaddingTop).toBe("8px");
    expect(desktop.inputHeight).toBeLessThan(44);

    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("mobile"));
    await expect.poll(async () => (await measure(page)).inputPaddingTop).toBe("12px");
    const mobile = await measure(page);
    expect(mobile.inputHeight).toBeGreaterThanOrEqual(44);
    expect(mobile.buttonHeight).toBeGreaterThanOrEqual(44);
    expect(mobile.inputFontSize).toBe("16px");
    expect(mobile.boxWidth).toBe(24);

    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("desktop"));
    await expect.poll(() => measure(page)).toEqual(desktop);
  });

  test("keep a desktop island inside a mobile page and the reverse", async ({ page }) => {
    await page.setContent(
      markup(`
        <div id="desktop" data-any-device-mode="desktop">${controls}</div>
        <div id="mobile" data-any-device-mode="mobile">${controls}</div>
      `)
    );
    await hydrated(page);
    await expect.poll(async () => (await measure(page, "#mobile")).inputPaddingTop).toBe("12px");
    expect((await measure(page, "#desktop")).inputPaddingTop).toBe("8px");

    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("mobile"));
    await expect
      .poll(() => page.evaluate(() => document.documentElement.getAttribute("data-any-device-mode")))
      .toBe("mobile");
    expect((await measure(page, "#desktop")).inputPaddingTop).toBe("8px");
    expect((await measure(page, "#mobile")).inputPaddingTop).toBe("12px");
  });

  test("restore the active theme's desktop values", async ({ page }) => {
    await page.setContent(
      markup(`<div id="desktop" data-any-device-mode="desktop">${controls}</div>`)
    );
    await hydrated(page);
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "bootstrap4-light-blue");
      (window as any).AnywhereUI.setDeviceMode("mobile");
    });
    // bootstrap4 buttons use 0.75rem horizontal padding, the default theme 1rem.
    await expect.poll(async () => (await measure(page, "#desktop")).buttonPaddingLeft).toBe("12px");
    await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    await expect.poll(async () => (await measure(page, "#desktop")).buttonPaddingLeft).toBe("16px");
  });

  test("leave unstyled components untouched", async ({ page }) => {
    await page.setContent(markup(`<any-input-text unstyled placeholder="Name"></any-input-text>`));
    await expect(page.locator("any-input-text")).toHaveClass(/hydrated/);
    const padding = () =>
      page.evaluate(
        () => getComputedStyle(document.querySelector("any-input-text")!.querySelector("input")!).padding
      );
    const desktop = await padding();
    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("mobile"));
    await expect
      .poll(() => page.evaluate(() => document.documentElement.getAttribute("data-any-device-mode")))
      .toBe("mobile");
    expect(await padding()).toBe(desktop);
  });

  test("expose safe-area insets as overridable variables", async ({ page }) => {
    await page.setContent(markup(`<div id="probe" style="padding-bottom: var(--anySafeAreaBottom)"></div>`));
    await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--anyTouchTarget").trim() !== "");
    expect(await page.evaluate(() => getComputedStyle(document.querySelector("#probe")!).paddingBottom)).toBe("0px");
    await page.evaluate(() => document.documentElement.style.setProperty("--anySafeAreaBottom", "34px"));
    expect(await page.evaluate(() => getComputedStyle(document.querySelector("#probe")!).paddingBottom)).toBe("34px");
  });

  test("keep the switch handle centered and inside the larger track", async ({ page }) => {
    await page.setContent(markup(`<any-input-switch checked></any-input-switch>`));
    await expect(page.locator("any-input-switch")).toHaveClass(/hydrated/);
    const handle = () =>
      page.evaluate(() => {
        const slider = document
          .querySelector("any-input-switch")!
          .shadowRoot!.querySelector(".any-inputswitch-slider")!;
        const before = getComputedStyle(slider, "::before");
        return { marginTop: before.marginTop, transform: before.transform, height: before.height };
      });
    expect(await handle()).toEqual({ marginTop: "-10px", transform: "matrix(1, 0, 0, 1, 20, 0)", height: "20px" });

    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("mobile"));
    // 52px track - 24px handle - 2 x 4px padding = 20px travel; -12px centers the 24px handle.
    await expect.poll(handle).toEqual({ marginTop: "-12px", transform: "matrix(1, 0, 0, 1, 20, 0)", height: "24px" });
  });
});
