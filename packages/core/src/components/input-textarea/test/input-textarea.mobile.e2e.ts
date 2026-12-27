import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

/** Size and text metrics of the native textarea inside `selector`. */
const metrics = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const textarea = document.querySelector(target)!.shadowRoot!.querySelector("textarea") as HTMLTextAreaElement;
    const style = getComputedStyle(textarea);
    return {
      height: textarea.getBoundingClientRect().height,
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      minHeight: style.minHeight,
    };
  }, selector);

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await page.evaluate(() => {
    (window as any).values = [];
    document.querySelectorAll("any-input-textarea").forEach((field) =>
      field.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(event.detail.value)
      )
    );
  });
  await expect(page.locator("any-input-textarea").first()).toHaveClass(/hydrated/);
};

test.describe("any-input-textarea mobile", () => {
  test("uses the touch sizes, 16px text and a taller line height", async ({ page }) => {
    await setup(page, `<any-input-textarea id="note" rows="1"></any-input-textarea>`);
    await expect.poll(() => deviceModeOf(page, "#note")).toBe("mobile");
    const note = await metrics(page, "#note");
    expect(note.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(note.fontSize).toBe("16px");
    expect(note.lineHeight).toBe("24px");
  });

  test("a tap focuses it, typing emits valueChange and auto resize grows it", async ({ page }) => {
    await setup(page, `<any-input-textarea id="note" rows="2" auto-resize></any-input-textarea>`);
    const before = (await metrics(page, "#note")).height;
    await page.locator("#note textarea").tap();
    await expect(page.locator("#note textarea")).toBeFocused();
    await page.keyboard.type("one");
    for (const line of ["two", "three", "four"]) {
      await page.keyboard.press("Enter");
      await page.keyboard.type(line);
    }
    expect(await page.evaluate(() => (window as any).values.at(-1))).toBe("one\ntwo\nthree\nfour");
    await expect.poll(async () => (await metrics(page, "#note")).height).toBeGreaterThan(before);
  });

  test("disabled and invalid states", async ({ page }) => {
    await setup(
      page,
      `<any-input-textarea id="off" value="fixed" disabled></any-input-textarea>
       <any-input-textarea id="bad" invalid helper-text="Tell us a bit more."></any-input-textarea>`
    );
    await expect(page.locator("#off textarea")).toBeDisabled();
    await page.locator("#off textarea").tap({ force: true });
    await expect(page.locator("#off textarea")).not.toBeFocused();
    await expect(page.locator("#off textarea")).toHaveValue("fixed");

    const bad = page.locator("#bad textarea");
    await expect(bad).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#bad .any-input-textarea-helper")).toHaveClass(/any-invalid-helper/);
  });

  test("an ancestor's device-mode wins over the global mode", async ({ page }) => {
    await setup(
      page,
      `<form device-mode="desktop"><any-input-textarea id="inherited" rows="1"></any-input-textarea></form>`
    );
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    expect((await metrics(page, "#inherited")).lineHeight).not.toBe("24px");
    expect((await metrics(page, "#inherited")).height).toBeLessThan(TOUCH_TARGET);
  });

  test("Pass Through sees the resolved mode and unstyled drops the touch sizing", async ({ page }) => {
    await setup(
      page,
      `<any-input-textarea id="pt"></any-input-textarea>
       <any-input-textarea id="plain" rows="1" unstyled></any-input-textarea>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        textarea: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt textarea")).toHaveAttribute("data-mode", "mobile");

    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    const plain = await metrics(page, "#plain");
    expect(plain.minHeight).not.toBe(`${TOUCH_TARGET}px`);
    expect(plain.lineHeight).not.toBe("24px");
  });
});
