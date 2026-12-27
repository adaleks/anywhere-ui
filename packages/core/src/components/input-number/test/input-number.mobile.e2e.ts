import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

/** Rects of the native input and of the spinner buttons inside `selector`. */
const layout = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const host = document.querySelector(target)!.shadowRoot!;
    const input = host.querySelector("any-input-text")!.shadowRoot!.querySelector("input") as HTMLInputElement;
    const rect = (element: Element | null) => {
      if (!element) return null;
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    const button = (selector: string) =>
      host.querySelector(`${selector} any-button`)?.shadowRoot?.querySelector("button") ?? null;
    return {
      input: rect(input),
      fontSize: getComputedStyle(input).fontSize,
      inputMode: input.getAttribute("inputmode"),
      up: rect(button(".any-inputnumber-button-up")),
      down: rect(button(".any-inputnumber-button-down")),
    };
  }, selector);

const value = (page: Page, selector: string) =>
  page.evaluate((target) => (document.querySelector(target) as any).value, selector);

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await expect(page.locator("any-input-number").first()).toHaveClass(/hydrated/);
  await expect(page.locator("any-input-number any-input-text").first()).toHaveClass(/hydrated/);
};

test.describe("any-input-number mobile", () => {
  test("uses 16px text, the touch height and side-by-side 44px stacked buttons", async ({ page }) => {
    await setup(page, `<any-input-number id="qty" value="2" show-buttons></any-input-number>`);
    await expect.poll(() => deviceModeOf(page, "#qty")).toBe("mobile");
    await expect.poll(async () => (await layout(page, "#qty")).up?.height ?? 0).toBeGreaterThanOrEqual(TOUCH_TARGET);
    const qty = await layout(page, "#qty");
    expect(qty.fontSize).toBe("16px");
    expect(qty.input!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    for (const button of [qty.up!, qty.down!]) {
      expect(button.width).toBeGreaterThanOrEqual(TOUCH_TARGET);
      expect(button.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    }
    // Decrement, then increment, on the same row after the field.
    expect(qty.down!.y).toBe(qty.up!.y);
    expect(qty.up!.x).toBeGreaterThan(qty.down!.x);
    expect(qty.down!.x).toBeGreaterThanOrEqual(qty.input!.x + qty.input!.width - 1);
  });

  test("taps on the spinner buttons step the value", async ({ page }) => {
    await setup(
      page,
      `<any-input-number id="qty" value="2" show-buttons></any-input-number>
       <any-input-number id="price" value="10" step="5" show-buttons button-layout="horizontal"></any-input-number>`
    );
    await expect.poll(async () => (await layout(page, "#qty")).up?.height ?? 0).toBeGreaterThanOrEqual(TOUCH_TARGET);
    await page.locator("#qty .any-inputnumber-button-up any-button button").tap();
    await expect.poll(() => value(page, "#qty")).toBe(3);
    await page.locator("#qty .any-inputnumber-button-down any-button button").tap();
    await page.locator("#qty .any-inputnumber-button-down any-button button").tap();
    await expect.poll(() => value(page, "#qty")).toBe(1);

    const price = await layout(page, "#price");
    expect(price.up!.width).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(price.down!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    await page.locator("#price .any-inputnumber-button-up any-button button").tap();
    await expect.poll(() => value(page, "#price")).toBe(15);
  });

  test("opens the decimal or the numeric keyboard and accepts typed digits", async ({ page }) => {
    await setup(
      page,
      `<any-input-number id="amount"></any-input-number>
       <any-input-number id="count" max-fraction-digits="0"></any-input-number>`
    );
    await expect.poll(async () => (await layout(page, "#amount")).inputMode).toBe("decimal");
    await expect.poll(async () => (await layout(page, "#count")).inputMode).toBe("numeric");

    await page.locator("#count input").tap();
    await page.keyboard.type("42");
    await page.keyboard.press("Tab");
    await expect.poll(() => value(page, "#count")).toBe(42);
  });

  test("disabled and readonly fields keep their value", async ({ page }) => {
    await setup(
      page,
      `<any-input-number id="off" value="5" show-buttons disabled></any-input-number>
       <any-input-number id="ro" value="5" show-buttons readonly></any-input-number>`
    );
    await expect(page.locator("#off input")).toBeDisabled();
    await page.locator("#off .any-inputnumber-button-up any-button button").tap({ force: true });
    await page.locator("#ro input").tap();
    await page.keyboard.type("9");
    expect(await value(page, "#off")).toBe(5);
    expect(await value(page, "#ro")).toBe(5);
  });

  test("the invalid state is announced", async ({ page }) => {
    await setup(
      page,
      `<any-input-number id="age" invalid helper-text="Enter your age."></any-input-number>`
    );
    const input = page.locator("#age input");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAttribute("aria-describedby", /-helper$/);
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-input-number id="own" show-buttons device-mode="desktop"></any-input-number>
       <form device-mode="desktop"><any-input-number id="inherited" show-buttons></any-input-number></form>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    for (const id of ["#own", "#inherited"]) {
      const field = await layout(page, id);
      expect(field.input!.height).toBeLessThan(TOUCH_TARGET);
      // Desktop keeps the stacked column: increment above decrement.
      expect(field.up!.y).toBeLessThan(field.down!.y);
    }
  });

  test("Pass Through sees the resolved mode and unstyled keeps the stacked column", async ({ page }) => {
    await setup(
      page,
      `<any-input-number id="pt"></any-input-number>
       <any-input-number id="plain" show-buttons unstyled></any-input-number>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt .any-inputnumber")).toHaveAttribute("data-mode", "mobile");

    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    const direction = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector("#plain")!.shadowRoot!.querySelector(".any-inputnumber-button-group")!)
          .flexDirection
    );
    expect(direction).not.toBe("row-reverse");
  });

  test("a field with buttons shrinks to 320px and narrower without horizontal scroll", async ({ page }) => {
    // 240px: the native input alone is wider than that minus the two buttons,
    // so the field has to shrink (fonts differ between machines).
    await page.setViewportSize({ width: 240, height: 640 });
    await setup(
      page,
      `<any-input-number value="10" show-buttons button-layout="horizontal" style="max-width: 100%"></any-input-number>
       <any-input-number value="3" show-buttons style="max-width: 100%"></any-input-number>`
    );
    expect(await hasHorizontalScroll(page)).toBe(false);
    // the holder is in the shadow root of each InputNumber's inner any-input-text
    const holders = await page.evaluate(() =>
      [...document.querySelectorAll("any-input-number")].map((host) => {
        const holder = host
          .shadowRoot!.querySelector("any-input-text")!
          .shadowRoot!.querySelector(".any-inputnumber-buttons")!;
        return holder.getBoundingClientRect().right <= window.innerWidth;
      })
    );
    expect(holders).toEqual([true, true]);
    // The spinner buttons keep their touch size while the field shrinks.
    const buttons = await page.evaluate(() =>
      [...document.querySelectorAll("any-input-number")].flatMap((host) =>
        [...host.shadowRoot!.querySelectorAll("any-button")].map(
          (button) => button.shadowRoot!.querySelector("button")!.getBoundingClientRect().width
        )
      )
    );
    expect(buttons).toHaveLength(4);
    for (const width of buttons) expect(width).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });
});
