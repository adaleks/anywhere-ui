import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding: 1rem">
       <p>Sign in with email</p>
       <any-divider id="divider" align="center" ${attributes}><span>Or continue with</span></any-divider>
       <p>Sign in with a passkey</p>
     </div>`,
  );
  await expect(page.locator("#divider")).toHaveClass(/hydrated/);
};

const metrics = (page: Page) =>
  page.locator("#divider").evaluate((host) => {
    const shadow = host.shadowRoot!;
    const root = getComputedStyle(shadow.querySelector('[part~="root"]')!);
    const content = getComputedStyle(shadow.querySelector('[part~="content"]')!);
    return { margin: root.marginTop, fontSize: content.fontSize };
  });

const rem = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

test.describe("any-divider mobile", () => {
  test("leaves 1.25rem around it and has 15px content on a phone", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#divider")).toBe("mobile");
    const mobile = { margin: `${(await rem(page)) * 1.25}px`, fontSize: "15px" };
    await expect.poll(() => metrics(page)).toEqual(mobile);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("deviceMode desktop keeps the compact divider, and switching to mobile follows", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#divider")).toBe("desktop");
    await expect.poll(() => metrics(page)).toEqual({ margin: `${await rem(page)}px`, fontSize: "14px" });

    await page.locator("#divider").evaluate((host) => ((host as any).deviceMode = "mobile"));
    const mobile = { margin: `${(await rem(page)) * 1.25}px`, fontSize: "15px" };
    await expect.poll(() => metrics(page)).toEqual(mobile);
  });

  test("spacing set by the app wins in mobile mode", async ({ page }) => {
    await setup(page, 'style="--dividerSpacing: 2rem"');
    const spacing = `${(await rem(page)) * 2}px`;
    await expect.poll(async () => (await metrics(page)).margin).toBe(spacing);
  });

  test("a tap on the divider does nothing and it never takes the focus", async ({ page }) => {
    await setup(page);
    await page.locator("#divider").tap();
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("ANY-DIVIDER");
    await expect(page.locator("#divider").locator('[role="separator"]')).toHaveAttribute("aria-label", "Or continue with");
  });

  test("unstyled drops the mobile spacing and size too", async ({ page }) => {
    await setup(page, "unstyled");
    const inherited = await page.locator("#divider").evaluate((host) => getComputedStyle(host).fontSize);
    await expect.poll(() => metrics(page)).toEqual({ margin: "0px", fontSize: inherited });
  });
});
