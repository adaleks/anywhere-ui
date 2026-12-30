import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding: 1rem">
       <label for="field">Code</label>
       <any-input-otp id="field" length="6" integer-only ${attributes}></any-input-otp>
     </div>`,
  );
  await expect(page.locator("#field")).toHaveClass(/hydrated/);
};

const cell = (page: Page, index: number) => page.locator("#field input").nth(index);

const cellSize = (page: Page) =>
  cell(page, 0).evaluate((input) => {
    const box = input.getBoundingClientRect();
    return { width: Math.round(box.width), height: Math.round(box.height), fontSize: getComputedStyle(input).fontSize };
  });

const cellValues = (page: Page) => page.locator("#field input").evaluateAll((cells: HTMLInputElement[]) => cells.map((c) => c.value));

test.describe("any-input-otp mobile", () => {
  test("cells reach the touch target, open the number pad and fit a narrow phone", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#field")).toBe("mobile");
    const size = await cellSize(page);
    expect(size.height).toBeGreaterThanOrEqual(44);
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(Number.parseFloat(size.fontSize)).toBeGreaterThanOrEqual(16);
    await expect(cell(page, 0)).toHaveAttribute("inputmode", "numeric");
    expect(await hasHorizontalScroll(page)).toBe(false);

    // eight cells on a 320px screen shrink instead of overflowing
    await page.setViewportSize({ width: 320, height: 640 });
    await page.locator("#field").evaluate((host: any) => (host.length = 8));
    await expect(page.locator("#field input")).toHaveCount(8);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a tap and the typing of a phone keyboard fill the cells; its Backspace steps back", async ({ page }) => {
    await setup(page);
    await cell(page, 0).tap();
    await expect(cell(page, 0)).toBeFocused();
    await page.keyboard.type("4821");
    await expect.poll(() => cellValues(page)).toEqual(["4", "8", "2", "1", "", ""]);
    await expect(cell(page, 4)).toBeFocused();
    // a phone keyboard's Backspace in a filled cell empties it through an input event
    await cell(page, 3).tap();
    await cell(page, 3).evaluate((input: HTMLInputElement) => {
      input.value = "";
      input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "deleteContentBackward" }));
    });
    await expect.poll(() => cellValues(page)).toEqual(["4", "8", "2", "", "", ""]);
    await expect(cell(page, 2)).toBeFocused();
  });

  test("the code a phone offers from a text message fills every cell", async ({ page }) => {
    await setup(page);
    await cell(page, 0).tap();
    // an autofill of the one-time code writes the whole code into the first cell
    await cell(page, 0).evaluate((input: HTMLInputElement) => {
      input.value = "731904";
      input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertReplacementText" }));
    });
    await expect.poll(() => cellValues(page)).toEqual(["7", "3", "1", "9", "0", "4"]);
    await expect(page.locator("#field")).toHaveJSProperty("value", "731904");
  });

  test("an input method composes in its cell and the result is taken when it ends", async ({ page }) => {
    await setup(page);
    await page.locator("#field").evaluate((host: any) => (host.integerOnly = false));
    await cell(page, 0).tap();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.imeSetComposition", { text: "a", selectionStart: 1, selectionEnd: 1 });
    await cdp.send("Input.imeSetComposition", { text: "ab", selectionStart: 2, selectionEnd: 2 });
    await cdp.send("Input.insertText", { text: "ab" });
    await expect.poll(() => cellValues(page)).toEqual(["a", "b", "", "", "", ""]);
    await expect(page.locator("#field")).toHaveJSProperty("value", "ab");
    await expect(cell(page, 2)).toBeFocused();
  });

  test("deviceMode desktop keeps the theme size; disabled takes no tap; unstyled drops the sizes", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#field")).toBe("desktop");
    await expect.poll(async () => (await cellSize(page)).height).toBeLessThan(44);

    await page.locator("#field").evaluate((host: any) => Object.assign(host, { deviceMode: "mobile", disabled: true, value: "12" }));
    await cell(page, 2).tap({ force: true });
    await expect(cell(page, 2)).not.toBeFocused();
    expect(await cellValues(page)).toEqual(["1", "2", "", "", "", ""]);

    await page.locator("#field").evaluate((host: any) => Object.assign(host, { disabled: false, unstyled: true }));
    await expect(page.locator("#field")).toHaveClass(/any-unstyled/);
    await expect.poll(async () => (await cellSize(page)).height).toBeLessThan(44);
  });
});
