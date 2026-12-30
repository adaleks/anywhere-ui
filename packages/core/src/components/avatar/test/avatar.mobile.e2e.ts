import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding:1rem; display:flex; align-items:center; gap:0.75rem">
       <any-avatar id="avatar" label="MN" aria-label="Mila Novak" ${attributes}></any-avatar>
       <span>Mila Novak</span>
     </div>`
  );
  await expect(page.locator("#avatar")).toHaveClass(/hydrated/);
};

const size = async (page: Page, selector = "#avatar") =>
  page.locator(selector).first().evaluate((host) => {
    const rect = host.shadowRoot!.querySelector('[part~="root"]')!.getBoundingClientRect();
    return [Math.round(rect.width), Math.round(rect.height)];
  });

const rem = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

test.describe("any-avatar mobile", () => {
  test("a normal avatar is 2.5rem, for list rows on a phone", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#avatar")).toBe("mobile");
    const base = await rem(page);
    expect(await size(page)).toEqual([2.5 * base, 2.5 * base]);
    await expect(page.getByRole("img", { name: "Mila Novak" })).toBeVisible();
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("large and xlarge keep their size; desktop deviceMode keeps 2rem", async ({ page }) => {
    await setup(page, 'size="large"');
    const base = await rem(page);
    expect(await size(page)).toEqual([3 * base, 3 * base]);
    await page.locator("#avatar").evaluate((avatar: any) => {
      avatar.size = "normal";
      avatar.deviceMode = "desktop";
    });
    await expect.poll(() => deviceModeOf(page, "#avatar")).toBe("desktop");
    // the new size renders after the mode attribute: wait for it
    await expect.poll(() => size(page)).toEqual([2 * base, 2 * base]);
  });

  test("an app's size wins over the mobile size", async ({ page }) => {
    await setup(page, 'style="--avatarSize: 24px"');
    expect(await size(page)).toEqual([24, 24]);
  });

  test("a tap on it does nothing and does not take the focus", async ({ page }) => {
    await setup(page);
    await page.locator("#avatar").tap();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  });

  test("unstyled keeps the desktop size and drops the colors", async ({ page }) => {
    await setup(page, "unstyled");
    const base = await rem(page);
    expect(await size(page)).toEqual([2 * base, 2 * base]);
    const background = await page
      .locator("#avatar")
      .evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!).backgroundColor);
    expect(background).toBe("rgba(0, 0, 0, 0)");
  });
});
