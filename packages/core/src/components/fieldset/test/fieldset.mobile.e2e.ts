import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding: 1rem">
       <any-fieldset id="fieldset" legend="Contact" toggleable ${attributes}>
         <any-input-text id="email" label="Email"></any-input-text>
       </any-fieldset>
     </div>`,
  );
  await expect(page.locator("#fieldset")).toHaveClass(/hydrated/);
  await expect(page.locator("#email")).toHaveClass(/hydrated/);
};

const expanded = (page: Page) =>
  page.locator("#fieldset").evaluate((host) => host.shadowRoot!.querySelector('[part~="toggleButton"]')!.getAttribute("aria-expanded"));

test.describe("any-fieldset mobile", () => {
  test("the legend button reaches the 44px touch target, a tap toggles it and the inputs follow it into mobile mode", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#fieldset")).toBe("mobile");
    expect(await deviceModeOf(page, "#email")).toBe("mobile");
    const button = page.getByRole("button", { name: "Contact" });
    const box = await button.boundingBox();
    expect(Math.round(box!.height)).toBeGreaterThanOrEqual(44);

    await button.tap();
    await expect.poll(() => expanded(page)).toBe("false");
    await button.tap();
    await expect.poll(() => expanded(page)).toBe("true");
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a desktop fieldset on a phone keeps its inputs in desktop mode", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#fieldset")).toBe("desktop");
    expect(await deviceModeOf(page, "#email")).toBe("desktop");
  });

  test("unstyled drops the mobile sizes too", async ({ page }) => {
    await setup(page, "unstyled");
    const sizes = await page.locator("#fieldset").evaluate((host) => {
      const shadow = host.shadowRoot!;
      return [getComputedStyle(shadow.querySelector('[part~="root"]')!).paddingLeft, getComputedStyle(shadow.querySelector('[part~="toggleButton"]')!).minHeight];
    });
    expect(sizes[0]).toBe("0px");
    expect(sizes[1]).not.toBe("44px");
  });
});
