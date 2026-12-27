import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

/** Size and text metrics of the native input inside `selector`. */
const metrics = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const root = document.querySelector(target)!.shadowRoot!;
    const input = root.querySelector("input") as HTMLInputElement;
    const helper = root.querySelector(".any-input-text-helper");
    const style = getComputedStyle(input);
    return {
      height: input.getBoundingClientRect().height,
      fontSize: style.fontSize,
      minHeight: style.minHeight,
      helperFontSize: helper ? getComputedStyle(helper).fontSize : null,
    };
  }, selector);

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await page.evaluate(() => {
    (window as any).values = [];
    document.querySelectorAll("any-input-text").forEach((field) =>
      field.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(`${field.id}:${event.detail}`)
      )
    );
  });
  await expect(page.locator("any-input-text").first()).toHaveClass(/hydrated/);
};

test.describe("any-input-text mobile", () => {
  test("uses the touch sizes and 16px text in mobile mode", async ({ page }) => {
    await setup(
      page,
      `<any-input-text id="email" label="Email" helper-text="We only use it to sign you in."></any-input-text>`
    );
    await expect.poll(() => deviceModeOf(page, "#email")).toBe("mobile");
    const email = await metrics(page, "#email");
    expect(email.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // 16px keeps iOS Safari from zooming into the focused field.
    expect(email.fontSize).toBe("16px");
    expect(email.helperFontSize).toBe("13px");
  });

  test("a tap focuses the field and typing emits valueChange", async ({ page }) => {
    await setup(page, `<any-input-text id="name" label="Name"></any-input-text>`);
    await page.locator("#name input").tap();
    await expect(page.locator("#name input")).toBeFocused();
    await page.keyboard.type("Ana");
    expect(await page.evaluate(() => (window as any).values.at(-1))).toBe("name:Ana");

    // Keyboard navigation moves on to the next field.
    await page.keyboard.press("Tab");
    await expect(page.locator("#name input")).not.toBeFocused();
  });

  test("disabled and readonly fields keep their value", async ({ page }) => {
    await setup(
      page,
      `<any-input-text id="off" label="Off" value="fixed" disabled></any-input-text>
       <any-input-text id="ro" label="Read only" value="fixed" readonly></any-input-text>`
    );
    await expect(page.locator("#off input")).toBeDisabled();
    await page.locator("#off input").tap({ force: true });
    await expect(page.locator("#off input")).not.toBeFocused();

    await page.locator("#ro input").tap();
    await page.keyboard.type("x");
    await expect(page.locator("#ro input")).toHaveValue("fixed");
    expect(await page.evaluate(() => (window as any).values)).toEqual([]);
    expect((await metrics(page, "#off")).height).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("the invalid state is announced and styled", async ({ page }) => {
    await setup(
      page,
      `<any-input-text id="mail" label="Email" invalid helper-text="Enter a valid email."></any-input-text>`
    );
    const input = page.locator("#mail input");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAttribute("aria-describedby", /-helper$/);
    await expect(page.locator("#mail .any-input-text-helper")).toHaveClass(/any-invalid-helper/);
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-input-text id="own" device-mode="desktop"></any-input-text>
       <form device-mode="desktop"><any-input-text id="inherited"></any-input-text></form>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    expect((await metrics(page, "#own")).height).toBeLessThan(TOUCH_TARGET);
    expect((await metrics(page, "#inherited")).height).toBeLessThan(TOUCH_TARGET);
  });

  test("Pass Through sees the resolved mode and unstyled drops the touch sizing", async ({ page }) => {
    await setup(
      page,
      `<any-input-text id="pt"></any-input-text>
       <any-input-text id="plain" unstyled></any-input-text>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        input: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt input")).toHaveAttribute("data-mode", "mobile");

    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    expect((await metrics(page, "#plain")).minHeight).not.toBe(`${TOUCH_TARGET}px`);
  });
});
