import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "", mask = "(999) 999-9999") => {
  await setMobileContent(
    page,
    `<div style="padding: 1rem">
       <label for="field">Phone</label>
       <any-input-mask id="field" mask="${mask}" placeholder="(555) 123-4567" style="width: 100%" ${attributes}></any-input-mask>
     </div>`,
  );
  await expect(page.locator("#field")).toHaveClass(/hydrated/);
};

const metrics = (page: Page) =>
  page.locator("#field input").evaluate((input) => {
    const style = getComputedStyle(input);
    return { height: Math.round(input.getBoundingClientRect().height), fontSize: style.fontSize };
  });

test.describe("any-input-mask mobile", () => {
  test("reaches the touch target with 16px text and opens the number pad", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#field")).toBe("mobile");
    const size = await metrics(page);
    expect(size.height).toBeGreaterThanOrEqual(44);
    expect(size.fontSize).toBe("16px");
    await expect(page.locator("#field input")).toHaveAttribute("inputmode", "numeric");
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a tap focuses the field and the typing of a phone keyboard fills the mask", async ({ page }) => {
    await setup(page);
    const input = page.locator("#field input");
    await input.tap();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("(___) ___-____");
    await page.keyboard.type("5551234567");
    await expect(input).toHaveValue("(555) 123-4567");
    await expect(page.locator("#field")).toHaveJSProperty("value", "(555) 123-4567");
  });

  test("an input method composes freely and the result is fitted when it ends", async ({ page }) => {
    await setup(page, "", "aa-9999");
    const input = page.locator("#field input");
    await input.tap();
    await expect(input).toHaveValue("__-____");
    const cdp = await page.context().newCDPSession(page);
    // a composing keyboard (Android, an IME) shows its text in the field until it commits
    await cdp.send("Input.imeSetComposition", { text: "a", selectionStart: 1, selectionEnd: 1 });
    await cdp.send("Input.imeSetComposition", { text: "ab", selectionStart: 2, selectionEnd: 2 });
    await cdp.send("Input.insertText", { text: "ab" });
    await expect(input).toHaveValue("ab-____");
    await cdp.send("Input.imeSetComposition", { text: "12x", selectionStart: 3, selectionEnd: 3 });
    await cdp.send("Input.insertText", { text: "12x" });
    await expect(input).toHaveValue("ab-12__");
    await expect(page.locator("#field")).toHaveJSProperty("value", "ab-12");
    await expect(input).toHaveAttribute("inputmode", "text");
  });

  test("deviceMode desktop keeps the theme size", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#field")).toBe("desktop");
    await expect.poll(async () => (await metrics(page)).height).toBeLessThan(44);
  });

  test("disabled takes no tap and unstyled drops the touch sizes", async ({ page }) => {
    await setup(page, 'disabled value="5551234567"');
    const input = page.locator("#field input");
    await input.tap({ force: true });
    await expect(input).not.toBeFocused();
    await expect(input).toHaveValue("(555) 123-4567");

    await page.locator("#field").evaluate((host: any) => Object.assign(host, { disabled: false, unstyled: true }));
    await expect(page.locator("#field")).toHaveClass(/any-unstyled/);
    await expect.poll(async () => (await metrics(page)).height).toBeLessThan(44);
  });
});
