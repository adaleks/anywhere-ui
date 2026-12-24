import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="display:flex;justify-content:space-between;align-items:center;padding:6rem 0.5rem">
       <any-tooltip id="help" content="A 2% fee applies to card payments." ${attributes}>
         <span id="fees" tabindex="0">Fees</span>
       </any-tooltip>
       <any-tooltip id="save-help" content="Saves a draft that you can publish later from the drafts list." ${attributes}>
         <any-button id="save" label="Save"></any-button>
       </any-tooltip>
     </div>
     <p id="outside">Somewhere else</p>
     <p>Saved <span id="count">0</span></p>`
  );
  await expect(page.locator("#help")).toHaveClass(/hydrated/);
  await expect(page.locator("#save-help")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    let saved = 0;
    document.querySelector("#save").addEventListener("click", () => {
      document.querySelector("#count").textContent = String(++saved);
    });
  });
};

const panel = (page: Page, id: string) => page.locator(`#${id} .any-tooltip`);

/** A finger resting on the element for `ms` without moving. */
const longPress = async (page: Page, selector: string, ms = 800) => {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`${selector} is not visible`);
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await touchDrag(page, point, point, { steps: 1, whileDown: () => page.waitForTimeout(ms) });
};

test.describe("any-tooltip mobile", () => {
  test("a tap shows the tooltip of a trigger without its own action, a tap elsewhere hides it", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#help")).toBe("mobile");
    await page.locator("#fees").tap();
    await expect(panel(page, "help")).toBeVisible();
    await expect(page.locator("#fees")).toHaveAttribute("aria-describedby", /any-tooltip-/);
    // a second tap on the trigger hides it again
    await page.locator("#fees").tap();
    await expect(panel(page, "help")).toBeHidden();

    await page.locator("#fees").tap();
    await expect(panel(page, "help")).toBeVisible();
    await page.locator("#outside").tap();
    await expect(panel(page, "help")).toBeHidden();
  });

  test("a tap on a button keeps its action; a long press shows the tooltip instead", async ({ page }) => {
    await setup(page);
    await page.locator("#save").tap();
    await expect(page.locator("#count")).toHaveText("1");
    await page.waitForTimeout(300);
    await expect(panel(page, "save-help")).toBeHidden();

    await longPress(page, "#save");
    await expect(panel(page, "save-help")).toBeVisible();
    await page.waitForTimeout(500);
    // the long press did not press the button
    await expect(page.locator("#count")).toHaveText("1");

    // and the next tap presses it again
    await page.locator("#outside").tap();
    await expect(panel(page, "save-help")).toBeHidden();
    await page.locator("#save").tap();
    await expect(page.locator("#count")).toHaveText("2");
  });

  test("a finger that moves (a scroll) does not show the tooltip", async ({ page }) => {
    await setup(page);
    const box = await page.locator("#save").boundingBox();
    const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await touchDrag(page, from, { x: from.x, y: from.y + 60 }, {
      steps: 6,
      whileDown: () => page.waitForTimeout(700),
    });
    await page.waitForTimeout(200);
    await expect(panel(page, "save-help")).toBeHidden();
  });

  test("touchHideDelay hides a tooltip shown by a touch", async ({ page }) => {
    await setup(page, 'touch-hide-delay="600"');
    await page.locator("#fees").tap();
    await expect(panel(page, "help")).toBeVisible();
    await page.waitForTimeout(900);
    await expect(panel(page, "help")).toBeHidden();
  });

  test("touchHideDelay=0 keeps it until a tap elsewhere", async ({ page }) => {
    await setup(page, 'touch-hide-delay="0"');
    await page.locator("#fees").tap();
    await page.waitForTimeout(3500);
    await expect(panel(page, "help")).toBeVisible();
    await page.locator("#outside").tap();
    await expect(panel(page, "help")).toBeHidden();
  });

  test("keyboard focus shows it and Escape hides it", async ({ page }) => {
    await setup(page);
    await page.locator("#fees").focus();
    await expect(panel(page, "help")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel(page, "help")).toBeHidden();
  });

  test("disabled: neither a tap nor a long press shows it, and the button still works", async ({ page }) => {
    await setup(page, "disabled");
    await page.locator("#fees").tap();
    await longPress(page, "#save");
    await page.waitForTimeout(300);
    await expect(panel(page, "help")).toBeHidden();
    await expect(panel(page, "save-help")).toBeHidden();
    // a disabled tooltip leaves the button alone: a tap presses it
    const before = Number(await page.locator("#count").textContent());
    await page.locator("#save").tap();
    await expect(page.locator("#count")).toHaveText(String(before + 1));
  });

  test("unstyled drops the mobile text size", async ({ page }) => {
    await setup(page, "unstyled");
    await page.locator("#fees").tap();
    await expect(panel(page, "help")).toBeVisible();
    const styles = await panel(page, "help").evaluate((element) => ({
      padding: getComputedStyle(element).paddingLeft,
      background: getComputedStyle(element).backgroundColor,
    }));
    expect(styles.padding).toBe("0px");
    expect(styles.background).toBe("rgba(0, 0, 0, 0)");
  });

  test("320px: a tooltip at the screen edge stays inside the viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    await longPress(page, "#save");
    await expect(panel(page, "save-help")).toBeVisible();
    await page.waitForTimeout(200);
    const rect = await panel(page, "save-help").boundingBox();
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(320);
    expect(await hasHorizontalScroll(page)).toBe(false);

    await page.locator("#outside").tap();
    await page.locator("#fees").tap();
    await expect(panel(page, "help")).toBeVisible();
    const left = await panel(page, "help").boundingBox();
    expect(left.x).toBeGreaterThanOrEqual(0);
  });
});
