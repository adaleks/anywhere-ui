import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, settledBox, setMobileContent, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<any-toast id="toast" ${attributes}></any-toast>
     <div style="height:150vh;padding:1rem">Page content</div>`
  );
  await expect(page.locator("#toast")).toHaveClass(/hydrated/);
};

const show = (page: Page, message: Record<string, unknown>) =>
  page.evaluate((entry) => (document.querySelector("#toast") as any).show(entry), message);

const messages = (page: Page) => page.locator("#toast .any-toast-message");

/**
 * A sideways swipe across a message, by `fraction` of its width. The finger
 * rests before it lifts unless `flick`, so only the distance counts.
 */
const swipe = async (page: Page, index: number, fraction: number, flick = false) => {
  const box = await messages(page).nth(index).boundingBox();
  const y = box.y + box.height / 2;
  const from = { x: box.x + box.width * (fraction < 0 ? 0.8 : 0.2), y };
  await touchDrag(page, from, { x: from.x + box.width * fraction, y }, {
    // a flick: a few big, quick moves
    steps: flick ? 3 : 8,
    whileDown: flick ? undefined : () => page.waitForTimeout(200),
  });
};

test.describe("any-toast mobile", () => {
  test("full-width messages at the chosen edge, clear of the safe area", async ({ page }) => {
    await setup(page, 'position="top-right"');
    expect(await deviceModeOf(page, "#toast")).toBe("mobile");
    await show(page, { summary: "Saved", detail: "Your changes were saved.", life: 0 });

    const viewport = page.viewportSize();
    const box = await messages(page).first().boundingBox();
    // spans the screen apart from the 0.75rem gutters, whatever the maxWidth
    expect(box.width).toBeGreaterThan(viewport.width - 32);
    expect(box.y).toBeLessThan(viewport.height / 2);

    // a bottom position sits at the bottom edge, above the home indicator
    await page.evaluate(() => {
      const toast = document.querySelector("#toast") as any;
      toast.position = "bottom-center";
      document.documentElement.style.setProperty("--anySafeAreaBottom", "34px");
    });
    await expect(page.locator("#toast .any-toast-container")).toHaveClass(/any-toast-container-bottom-center/);
    const bottom = await messages(page).first().boundingBox();
    expect(bottom.width).toBeGreaterThan(viewport.width - 32);
    expect(viewport.height - (bottom.y + bottom.height)).toBeGreaterThanOrEqual(34 + 12 - 1);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("touch-sized close button that closes the message", async ({ page }) => {
    await setup(page);
    await show(page, { summary: "Saved", life: 0 });
    const close = page.locator("#toast .any-toast-close");
    // Measure once the message has slid in: mid-animation the box is a fraction short.
    const box = await settledBox(close);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    // the hit area does not make a one-line message taller
    const message = await messages(page).first().boundingBox();
    const content = await page.locator("#toast .any-toast-content").boundingBox();
    // padding (2 × 0.75rem) and border (2 × 1px) around the text, nothing more
    expect(message.height - content.height).toBeLessThanOrEqual(26 + 1);

    await close.tap();
    await expect(messages(page)).toHaveCount(0);
  });

  test("a sideways swipe dismisses the message, a short one snaps back", async ({ page }) => {
    await setup(page);
    await show(page, { summary: "Swipe me", life: 0 });

    await swipe(page, 0, 0.15);
    await expect(messages(page)).toHaveCount(1);
    await expect
      .poll(() => messages(page).first().evaluate((element) => getComputedStyle(element).transform))
      .toBe("none");

    await swipe(page, 0, 0.6);
    await expect(messages(page)).toHaveCount(0);

    // to the left too
    await show(page, { summary: "Swipe me left", life: 0 });
    await swipe(page, 0, -0.6);
    await expect(messages(page)).toHaveCount(0);

    // a short, fast flick is enough
    await show(page, { summary: "Flick me", life: 0 });
    await swipe(page, 0, 0.15, true);
    await expect(messages(page)).toHaveCount(0);
  });

  test("a short drag that starts on the close button does not close the message", async ({ page }) => {
    await setup(page);
    await show(page, { summary: "Stay", life: 0 });
    const close = await page.locator("#toast .any-toast-close").boundingBox();
    const at = { x: close.x + close.width / 2, y: close.y + close.height / 2 };
    await touchDrag(page, at, { x: at.x - 40, y: at.y }, {
      steps: 4,
      whileDown: () => page.waitForTimeout(200),
    });
    await expect(messages(page)).toHaveCount(1);
  });

  test("a vertical drag scrolls the page instead of moving the message", async ({ page }) => {
    await setup(page, 'position="bottom-center"');
    await show(page, { summary: "Scroll past me", life: 0 });
    const box = await messages(page).first().boundingBox();
    const x = box.x + box.width / 2;
    await touchDrag(page, { x, y: box.y + box.height / 2 }, { x: x + 6, y: box.y - 200 }, { steps: 10 });
    await expect(messages(page)).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    expect(await messages(page).first().evaluate((element) => element.style.transform)).toBe("");
  });

  test("a finger on the message holds its life", async ({ page }) => {
    await setup(page);
    await show(page, { summary: "Hold me", life: 600 });
    const box = await messages(page).first().boundingBox();
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await touchDrag(page, at, at, {
      steps: 1,
      whileDown: async () => {
        await page.waitForTimeout(900);
        await expect(messages(page)).toHaveCount(1);
      },
    });
    // the timer restarts with the time that was left
    await expect(messages(page)).toHaveCount(0, { timeout: 2000 });
  });

  test("a message that is not closable has no close button and does not swipe", async ({ page }) => {
    await setup(page);
    await show(page, { summary: "Required", closable: false, life: 0 });
    await expect(page.locator("#toast .any-toast-close")).toHaveCount(0);
    await swipe(page, 0, 0.7, true);
    await expect(messages(page)).toHaveCount(1);
  });

  test("shows at most mobileStackLimit messages, the newest ones", async ({ page }) => {
    await setup(page, 'mobile-stack-limit="2"');
    for (const summary of ["One", "Two", "Three"]) await show(page, { summary, life: 0 });
    await expect(messages(page)).toHaveCount(2);
    await expect(page.locator("#toast .any-toast-summary")).toHaveText(["Two", "Three"]);

    // closing one brings the older message back
    await page.locator("#toast .any-toast-close").last().tap();
    await expect(page.locator("#toast .any-toast-summary")).toHaveText(["One", "Two"]);
  });

  test("a renderer shows only its own group", async ({ page }) => {
    await setMobileContent(
      page,
      `<any-toast id="toast"></any-toast><any-toast id="other" group="other"></any-toast>`
    );
    await expect(page.locator("#other")).toHaveClass(/hydrated/);
    await show(page, { summary: "Default", life: 0 });
    await page.evaluate(() => (document.querySelector("#other") as any).show({ summary: "Other", life: 0 }));
    await expect(page.locator("#toast .any-toast-summary")).toHaveText(["Default"]);
    await expect(page.locator("#other .any-toast-summary")).toHaveText(["Other"]);
  });

  test("keyboard: the close button is reachable and closes with Enter", async ({ page }) => {
    await setup(page);
    await show(page, { summary: "Keyboard", life: 0 });
    await page.locator("#toast .any-toast-close").focus();
    await page.keyboard.press("Enter");
    await expect(messages(page)).toHaveCount(0);
  });

  test("desktop deviceMode keeps the floating stack", async ({ page }) => {
    await setup(page, 'device-mode="desktop" max-width="16rem"');
    expect(await deviceModeOf(page, "#toast")).toBe("desktop");
    await show(page, { summary: "Desktop", life: 0 });
    const box = await messages(page).first().boundingBox();
    expect(box.width).toBeLessThanOrEqual(16 * 16 + 1);
    expect((await page.locator("#toast .any-toast-close").boundingBox()).width).toBeLessThan(44);
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, "unstyled");
    await show(page, { summary: "Plain", life: 0 });
    const close = await page.locator("#toast .any-toast-close").boundingBox();
    expect(close.height).toBeLessThan(44);
    const padding = await page
      .locator("#toast .any-toast-container")
      .evaluate((element) => getComputedStyle(element).paddingLeft);
    expect(padding).not.toBe("12px");
  });

  test("320px: the message fits and the page does not scroll sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, 'position="top-center"');
    await show(page, {
      summary: "Your order has shipped",
      detail: "Tracking number AB-1234567890-XYZ will be active within 24 hours.",
      life: 0,
    });
    const box = await messages(page).first().boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
