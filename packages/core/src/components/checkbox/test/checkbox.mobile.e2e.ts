import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import {
  deviceModeOf,
  hasHorizontalScroll,
  setMobileContent,
  tapAbove,
} from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

/** Box size, label row height and hit-area ring of the checkbox `selector`. */
const metrics = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const root = document.querySelector(target)!.shadowRoot!;
    const box = root.querySelector(".any-checkbox-box") as HTMLElement;
    const label = root.querySelector(".any-checkbox-label") as HTMLElement | null;
    const helper = root.querySelector(".any-checkbox-helper") as HTMLElement | null;
    return {
      box: box.getBoundingClientRect().width,
      label: label ? label.getBoundingClientRect().height : 0,
      ring: getComputedStyle(box, "::before").content,
      helperFontSize: helper ? getComputedStyle(helper).fontSize : null,
    };
  }, selector);

const changes = (page: Page) => page.evaluate(() => (window as any).changes as string[]);

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await page.evaluate(() => {
    (window as any).changes = [];
    document.querySelectorAll("any-checkbox").forEach((box) =>
      box.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).changes.push(`${box.id}:${event.detail.checked}`)
      )
    );
  });
  await expect(page.locator("any-checkbox").first()).toHaveClass(/hydrated/);
};

test.describe("any-checkbox mobile", () => {
  test("uses the touch box and a 44px label row", async ({ page }) => {
    await setup(page, `<any-checkbox id="terms" label="Accept the terms"></any-checkbox>`);
    await expect.poll(() => deviceModeOf(page, "#terms")).toBe("mobile");
    const terms = await metrics(page, "#terms");
    expect(terms.box).toBe(24);
    expect(terms.label).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("the hit area around the box and the label toggle it", async ({ page }) => {
    await setup(page, `<any-checkbox id="terms" label="Accept the terms"></any-checkbox>`);
    // 7px above the 24px box: inside the 44px hit area, outside the box.
    await tapAbove(page, "#terms .any-checkbox-box", 7);
    await expect(page.locator("#terms")).toHaveJSProperty("checked", true);

    await page.locator("#terms .any-checkbox-label").tap();
    await expect(page.locator("#terms")).toHaveJSProperty("checked", false);
    expect(await changes(page)).toEqual(["terms:true", "terms:false"]);
  });

  test("Space toggles the focused checkbox", async ({ page }) => {
    await setup(page, `<any-checkbox id="news" label="Newsletter"></any-checkbox>`);
    await page.locator("#news input[type='checkbox']").focus();
    await page.keyboard.press("Space");
    await expect(page.locator("#news")).toHaveJSProperty("checked", true);
  });

  test("a tap clears the indeterminate state and checks the box", async ({ page }) => {
    await setup(page, `<any-checkbox id="all" label="Select all"></any-checkbox>`);
    await page.evaluate(() => ((document.querySelector("#all") as any).indeterminate = true));
    await expect(page.locator("#all input[type='checkbox']")).toHaveAttribute("aria-checked", "mixed");
    await page.locator("#all .any-checkbox-box").tap();
    await expect(page.locator("#all input[type='checkbox']")).toHaveAttribute("aria-checked", "true");
  });

  test("disabled and readonly checkboxes ignore taps", async ({ page }) => {
    await setup(
      page,
      `<any-checkbox id="off" label="Off" disabled></any-checkbox>
       <any-checkbox id="ro" label="Read only" readonly></any-checkbox>`
    );
    await tapAbove(page, "#off .any-checkbox-box", 7);
    // force: a label forwards Playwright's actionability check to its disabled input.
    await page.locator("#off .any-checkbox-label").tap({ force: true });
    await page.locator("#ro .any-checkbox-label").tap();
    await page.locator("#ro .any-checkbox-box").tap();
    await expect(page.locator("#off")).toHaveJSProperty("checked", false);
    await expect(page.locator("#ro")).toHaveJSProperty("checked", false);
    expect(await changes(page)).toEqual([]);
  });

  test("the invalid state is announced and the helper text grows", async ({ page }) => {
    await setup(
      page,
      `<any-checkbox id="terms" label="Terms" invalid helper-text="Accept the terms to continue."></any-checkbox>`
    );
    const input = page.locator("#terms input[type='checkbox']");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = await input.getAttribute("aria-describedby");
    await expect(page.locator(`#terms #${describedBy}`)).toHaveText("Accept the terms to continue.");
    expect((await metrics(page, "#terms")).helperFontSize).toBe("13px");
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-checkbox id="own" label="Own" device-mode="desktop"></any-checkbox>
       <div device-mode="desktop"><any-checkbox id="inherited" label="Inherited"></any-checkbox></div>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    expect((await metrics(page, "#own")).box).toBe(20);
    expect((await metrics(page, "#inherited")).box).toBe(20);
  });

  test("Pass Through sees the resolved mode and unstyled drops the hit area", async ({ page }) => {
    await setup(
      page,
      `<any-checkbox id="pt" label="PT"></any-checkbox>
       <any-checkbox id="plain" label="Plain" unstyled></any-checkbox>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        box: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt .any-checkbox-box")).toHaveAttribute("data-mode", "mobile");
    expect((await metrics(page, "#pt")).ring).toBe('""');

    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    const plain = await metrics(page, "#plain");
    expect(plain.ring).toBe("none");
    expect(plain.label).toBeLessThan(TOUCH_TARGET);
  });

  test("a long label wraps at 320px without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<any-checkbox id="long" label="I agree to the terms of service, the privacy policy and the cookie policy"></any-checkbox>`
    );
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
