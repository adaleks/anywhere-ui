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

/** Box size, label row height and hit-area ring of the radio button `selector`. */
const metrics = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const root = document.querySelector(target)!.shadowRoot!;
    const box = root.querySelector(".any-radiobutton-box") as HTMLElement;
    const label = root.querySelector(".any-radiobutton-label") as HTMLElement;
    const helper = root.querySelector(".any-radiobutton-helper") as HTMLElement | null;
    return {
      box: box.getBoundingClientRect().width,
      label: label.getBoundingClientRect().height,
      ring: getComputedStyle(box, "::before").content,
      helperFontSize: helper ? getComputedStyle(helper).fontSize : null,
    };
  }, selector);

const GROUP = `<any-radio-group id="size" value="m">
  <any-radio-button id="s" value="s" label="Small"></any-radio-button>
  <any-radio-button id="m" value="m" label="Medium"></any-radio-button>
  <any-radio-button id="xl" value="xl" label="Sold out" disabled></any-radio-button>
</any-radio-group>`;

const groupValue = (page: Page) =>
  page.evaluate(() => (document.querySelector("#size") as any).value);

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await expect(page.locator("any-radio-button").first()).toHaveClass(/hydrated/);
};

test.describe("any-radio-button mobile", () => {
  test("uses the touch box and a 44px label row", async ({ page }) => {
    await setup(page, GROUP);
    await expect.poll(() => deviceModeOf(page, "#s")).toBe("mobile");
    const small = await metrics(page, "#s");
    expect(small.box).toBe(24);
    expect(small.label).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("the hit area around the box and the label select it", async ({ page }) => {
    await setup(page, GROUP);
    await tapAbove(page, "#s .any-radiobutton-box", 7);
    await expect.poll(() => groupValue(page)).toBe("s");
    await expect(page.locator("#s .any-radiobutton-box")).toHaveClass(/any-highlight/);

    await page.locator("#m .any-radiobutton-label").tap();
    await expect.poll(() => groupValue(page)).toBe("m");
  });

  test("Space selects the focused radio button", async ({ page }) => {
    await setup(page, GROUP);
    await page.locator("#s input[type='radio']").focus();
    await page.keyboard.press("Space");
    await expect.poll(() => groupValue(page)).toBe("s");
  });

  test("a disabled radio button ignores taps", async ({ page }) => {
    await setup(page, GROUP);
    await tapAbove(page, "#xl .any-radiobutton-box", 7);
    // force: Playwright waits for the disabled radio to become enabled otherwise.
    await page.locator("#xl .any-radiobutton-label").tap({ force: true });
    expect(await groupValue(page)).toBe("m");
    expect((await metrics(page, "#xl")).label).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("the invalid state is announced and the helper text grows", async ({ page }) => {
    await setup(
      page,
      `<any-radio-button id="plan" value="pro" label="Pro" invalid helper-text="Choose a plan."></any-radio-button>`
    );
    const input = page.locator("#plan input[type='radio']");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = await input.getAttribute("aria-describedby");
    await expect(page.locator(`#plan #${describedBy}`)).toHaveText("Choose a plan.");
    expect((await metrics(page, "#plan")).helperFontSize).toBe("13px");
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-radio-button id="own" value="a" label="Own" device-mode="desktop"></any-radio-button>
       <div device-mode="desktop"><any-radio-button id="inherited" value="b" label="Inherited"></any-radio-button></div>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    expect((await metrics(page, "#own")).box).toBe(20);
    expect((await metrics(page, "#inherited")).box).toBe(20);
  });

  test("Pass Through sees the resolved mode and unstyled drops the hit area", async ({ page }) => {
    await setup(
      page,
      `<any-radio-button id="pt" value="a" label="PT"></any-radio-button>
       <any-radio-button id="plain" value="b" label="Plain" unstyled></any-radio-button>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        box: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt .any-radiobutton-box")).toHaveAttribute("data-mode", "mobile");
    expect((await metrics(page, "#pt")).ring).toBe('""');

    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    const plain = await metrics(page, "#plain");
    expect(plain.ring).toBe("none");
    expect(plain.label).toBeLessThan(TOUCH_TARGET);
  });

  test("a long label fits at 320px without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<any-radio-button id="long" value="a" label="Deliver to the address on file, or the nearest pick-up point"></any-radio-button>`
    );
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
