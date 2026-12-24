import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

/** Size, font size and background of the native button inside `selector`. */
const metrics = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const button = document.querySelector(target)!.shadowRoot!.querySelector("button")!;
    const style = getComputedStyle(button);
    return {
      height: button.getBoundingClientRect().height,
      fontSize: style.fontSize,
      minHeight: style.minHeight,
      background: style.backgroundColor,
    };
  }, selector);

const changes = (page: Page) => page.evaluate(() => (window as any).changes as string[]);

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await page.evaluate(() => {
    (window as any).changes = [];
    document.querySelectorAll("any-toggle-button").forEach((button) =>
      button.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).changes.push(`${button.id}:${event.detail.checked}`)
      )
    );
  });
  await expect(page.locator("any-toggle-button").first()).toHaveClass(/hydrated/);
};

test.describe("any-toggle-button mobile", () => {
  test("every size reaches the touch target with 16px text", async ({ page }) => {
    await setup(
      page,
      `<any-toggle-button id="normal" unchecked-label="Follow"></any-toggle-button>
       <any-toggle-button id="small" size="small" unchecked-label="Mute"></any-toggle-button>`
    );
    await expect.poll(() => deviceModeOf(page, "#normal")).toBe("mobile");
    const normal = await metrics(page, "#normal");
    expect(normal.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(normal.fontSize).toBe("16px");
    expect((await metrics(page, "#small")).height).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("a tap toggles it and leaves no hover colour behind", async ({ page }) => {
    await setup(
      page,
      `<any-toggle-button id="follow" unchecked-label="Follow" checked-label="Following"></any-toggle-button>
       <any-toggle-button id="other" unchecked-label="Other"></any-toggle-button>`
    );
    const button = page.locator("#follow button");
    await button.tap();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await button.tap();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    expect(await changes(page)).toEqual(["follow:true", "follow:false"]);
    // The finger is gone; once the colour transition ends, the button looks
    // like its untouched sibling again (no stuck hover colour).
    const untouched = (await metrics(page, "#other")).background;
    await expect.poll(async () => (await metrics(page, "#follow")).background).toBe(untouched);
  });

  test("Space and Enter toggle the focused button", async ({ page }) => {
    await setup(page, `<any-toggle-button id="follow" unchecked-label="Follow"></any-toggle-button>`);
    await page.locator("#follow button").focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    expect(await changes(page)).toEqual(["follow:true", "follow:false"]);
  });

  test("disabled and readonly buttons ignore taps", async ({ page }) => {
    await setup(
      page,
      `<any-toggle-button id="off" unchecked-label="Off" disabled></any-toggle-button>
       <any-toggle-button id="ro" unchecked-label="Read only" readonly></any-toggle-button>`
    );
    await page.locator("#off button").tap({ force: true });
    await page.locator("#ro button").tap();
    await expect(page.locator("#off button")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#ro button")).toHaveAttribute("aria-pressed", "false");
    expect(await changes(page)).toEqual([]);
    expect((await metrics(page, "#off")).height).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("the invalid state is announced", async ({ page }) => {
    await setup(
      page,
      `<any-toggle-button id="terms" unchecked-label="Accept" invalid helper-text="Accept to continue."></any-toggle-button>`
    );
    const button = page.locator("#terms button");
    await expect(button).toHaveAttribute("aria-invalid", "true");
    const describedBy = await button.getAttribute("aria-describedby");
    await expect(page.locator(`#terms #${describedBy}`)).toHaveText("Accept to continue.");
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-toggle-button id="own" unchecked-label="Own" size="small" device-mode="desktop"></any-toggle-button>
       <div device-mode="desktop"><any-toggle-button id="inherited" size="small" unchecked-label="Inherited"></any-toggle-button></div>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    expect((await metrics(page, "#own")).height).toBeLessThan(TOUCH_TARGET);
    expect((await metrics(page, "#inherited")).height).toBeLessThan(TOUCH_TARGET);
  });

  test("Pass Through sees the resolved mode and unstyled drops the touch sizing", async ({ page }) => {
    await setup(
      page,
      `<any-toggle-button id="pt" unchecked-label="PT"></any-toggle-button>
       <any-toggle-button id="plain" unchecked-label="Plain" unstyled></any-toggle-button>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt button")).toHaveAttribute("data-mode", "mobile");
    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    expect((await metrics(page, "#plain")).minHeight).not.toBe(`${TOUCH_TARGET}px`);
  });

  test("a row of buttons wraps at 320px without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<div style="display: flex; flex-wrap: wrap; gap: 0.5rem">
         <any-toggle-button unchecked-label="Notifications"></any-toggle-button>
         <any-toggle-button unchecked-label="Newsletter"></any-toggle-button>
         <any-toggle-button unchecked-label="Offers"></any-toggle-button>
       </div>`
    );
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
