import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  for (const host of await page.locator("any-password").all()) {
    await expect(host).toHaveClass(/hydrated/);
  }
};

/** Sizes of the field, the show/hide button and the inline strength. */
const layout = (page: Page, selector = "any-password") =>
  page.evaluate((target) => {
    const root = document.querySelector(target)!.shadowRoot!;
    const box = (element: Element | null) => element?.getBoundingClientRect().toJSON() ?? null;
    const input = root.querySelector("input")!;
    const panel = root.querySelector(".any-password-panel");
    return {
      input: box(input),
      fontSize: getComputedStyle(input).fontSize,
      helperFontSize: (() => {
        const helper = root.querySelector("[part~='helper']");
        return helper ? getComputedStyle(helper).fontSize : null;
      })(),
      toggleButton: box(
        (root.querySelector(".any-password-toggle") as HTMLElement | null)?.shadowRoot?.querySelector("button") ?? null
      ),
      panel: box(panel),
      panelBorder: panel ? getComputedStyle(panel).borderTopWidth : null,
      overlay: !!root.querySelector("any-overlay"),
    };
  }, selector);

test.describe("any-password mobile", () => {
  test("uses the touch sizes for the field and the show/hide button", async ({ page }) => {
    await setup(
      page,
      `<any-password id="pw" toggle-mask helper-text="At least 8 characters" style="width: 18rem"></any-password>`
    );
    await expect.poll(() => deviceModeOf(page, "#pw")).toBe("mobile");
    const sizes = await layout(page);
    expect(sizes.input.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // 16px keeps iOS Safari from zooming into the focused field
    expect(sizes.fontSize).toBe("16px");
    // the shared helper text of the input skin, a little larger on a phone
    expect(sizes.helperFontSize).toBe("13px");
    expect(sizes.toggleButton.width).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(sizes.toggleButton.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(sizes.toggleButton.right).toBeLessThanOrEqual(sizes.input.right + 0.5);
  });

  test("the strength shows inline under the field, not in a floating panel", async ({ page }) => {
    await setup(
      page,
      `<any-password feedback toggle-mask style="width: 18rem"></any-password>
       <p id="below">Below the field</p>`
    );
    const input = page.locator("any-password input");
    const info = page.locator("any-password [part~='info']");
    expect((await layout(page)).overlay).toBe(false);

    await input.tap();
    await expect(info).toHaveText("Enter a password");
    await page.keyboard.type("Abc12345");
    await expect(info).toHaveText("Strong");
    const sizes = await layout(page);
    // inline: under the field, in the page flow (it pushes the next content down), no panel frame
    expect(sizes.panel.top).toBeGreaterThanOrEqual(sizes.input.bottom);
    expect(sizes.panelBorder).toBe("0px");
    const below = await page.locator("#below").boundingBox();
    expect(below!.y).toBeGreaterThanOrEqual(sizes.panel.bottom);

    // it stays while the field has a value
    await page.locator("#below").tap();
    await expect(info).toBeVisible();
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a tap on the show/hide button reveals the password and keeps the keyboard up", async ({ page }) => {
    await setup(page, `<any-password toggle-mask value="s3cret" style="width: 18rem"></any-password>`);
    const input = page.locator("any-password input");
    await input.tap();
    await page.locator("any-password .any-password-toggle button").tap();
    await expect(input).toHaveAttribute("type", "text");
    await expect(input).toBeFocused();
  });

  test("disabled blocks the tap, the toggle and the inline strength", async ({ page }) => {
    await setup(page, `<any-password disabled toggle-mask feedback value="s3cret" style="width: 18rem"></any-password>`);
    const input = page.locator("any-password input");
    await input.tap({ force: true });
    await page.locator("any-password .any-password-toggle button").tap({ force: true });
    await expect(input).not.toBeFocused();
    await expect(input).toHaveAttribute("type", "password");
    await expect(page.locator("any-password .any-password-panel")).toHaveCount(0);
  });

  test("unstyled drops the touch sizing and the meter look", async ({ page }) => {
    await setup(page, `<any-password unstyled feedback value="abc"></any-password>`);
    await expect(page.locator("any-password")).toHaveClass(/any-unstyled/);
    const styles = await page.evaluate(() => {
      const root = document.querySelector("any-password")!.shadowRoot!;
      return {
        minHeight: getComputedStyle(root.querySelector("input")!).minHeight,
        meter: getComputedStyle(root.querySelector(".any-password-meter-label")!).backgroundColor,
      };
    });
    expect(styles.minHeight).not.toBe(`${TOUCH_TARGET}px`);
    expect(styles.meter).toBe("rgba(0, 0, 0, 0)");
    // the inline strength still tells the strength
    await expect(page.locator("any-password [part~='info']")).toHaveText("Weak");
  });
});
