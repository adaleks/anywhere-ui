import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

const PERIODS = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Quarter", value: "quarter" },
  { label: "Year", value: "year", disabled: true },
];

/** Layout of the group `selector` and of its segments. */
const layout = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const root = document.querySelector(target)!.shadowRoot!;
    const group = root.querySelector(".any-selectbutton") as HTMLElement;
    const buttons = [...root.querySelectorAll("any-toggle-button")].map(
      (toggle) => toggle.shadowRoot!.querySelector("button")!
    );
    const style = getComputedStyle(group);
    return {
      overflowX: style.overflowX,
      flexWrap: style.flexWrap,
      scrolls: group.scrollWidth > group.clientWidth,
      groupRight: group.getBoundingClientRect().right,
      heights: buttons.map((button) => button.getBoundingClientRect().height),
      fontSize: buttons[0] ? getComputedStyle(buttons[0]).fontSize : null,
      // A squeezed segment cuts its label: its content is wider than its box.
      squeezed: buttons.some((button) => button.scrollWidth > button.clientWidth + 1),
    };
  }, selector);

const value = (page: Page, selector: string) =>
  page.evaluate((target) => (document.querySelector(target) as any).value, selector);

const segment = (page: Page, selector: string, index: number) =>
  page.locator(`${selector} any-toggle-button[data-index="${index}"] button`);

const setup = async (page: Page, html: string, options = PERIODS) => {
  await setMobileContent(page, html);
  await page.evaluate((items) => {
    document.querySelectorAll("any-select-button").forEach((group: any) => {
      group.options = items;
      group.value = "week";
    });
  }, options);
  await expect(page.locator("any-select-button").first()).toHaveClass(/hydrated/);
  await expect(page.locator("any-select-button any-toggle-button").first()).toHaveClass(/hydrated/);
};

test.describe("any-select-button mobile", () => {
  test("its segments inherit the mode and reach the touch target", async ({ page }) => {
    await setup(page, `<any-select-button id="period" aria-label="Period"></any-select-button>`);
    await expect.poll(() => deviceModeOf(page, "#period")).toBe("mobile");
    const period = await layout(page, "#period");
    for (const height of period.heights) expect(height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(period.fontSize).toBe("16px");
  });

  test("a tap selects a segment; arrow keys move between segments", async ({ page }) => {
    await setup(page, `<any-select-button id="period" aria-label="Period"></any-select-button>`);
    await segment(page, "#period", 0).tap();
    await expect.poll(() => value(page, "#period")).toBe("day");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    await expect.poll(() => value(page, "#period")).toBe("week");
  });

  test("on a narrow phone the group scrolls sideways instead of squeezing the labels", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, `<any-select-button id="period" aria-label="Period"></any-select-button>`);
    const period = await layout(page, "#period");
    expect(period.overflowX).toBe("auto");
    expect(period.scrolls).toBe(true);
    expect(period.squeezed).toBe(false);
    expect(await hasHorizontalScroll(page)).toBe(false);

    // The last enabled segment is reachable: scrolling brings it into view.
    const quarter = segment(page, "#period", 3);
    await quarter.scrollIntoViewIfNeeded();
    await quarter.tap();
    await expect.poll(() => value(page, "#period")).toBe("quarter");
  });

  test("disabled options, a disabled group and a readonly group ignore taps", async ({ page }) => {
    await setup(
      page,
      `<any-select-button id="period" aria-label="Period"></any-select-button>
       <any-select-button id="off" aria-label="Off" disabled></any-select-button>
       <any-select-button id="ro" aria-label="Read only" readonly></any-select-button>`,
      PERIODS.slice(0, 2).concat(PERIODS[4])
    );
    await segment(page, "#period", 2).tap({ force: true });
    await segment(page, "#off", 0).tap({ force: true });
    await segment(page, "#ro", 0).tap();
    expect(await value(page, "#period")).toBe("week");
    expect(await value(page, "#off")).toBe("week");
    expect(await value(page, "#ro")).toBe("week");
  });

  test("the invalid state is announced", async ({ page }) => {
    await setup(
      page,
      `<any-select-button id="period" aria-label="Period" invalid helper-text="Pick a period."></any-select-button>`
    );
    const group = page.locator("#period [role='group']");
    await expect(group).toHaveAttribute("aria-invalid", "true");
    const describedBy = await group.getAttribute("aria-describedby");
    await expect(page.locator(`#period #${describedBy}`)).toHaveText("Pick a period.");
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-select-button id="own" aria-label="Own" device-mode="desktop" size="small"></any-select-button>
       <div device-mode="desktop"><any-select-button id="inherited" aria-label="Inherited" size="small"></any-select-button></div>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    for (const id of ["#own", "#inherited"]) {
      const group = await layout(page, id);
      expect(group.heights[0]).toBeLessThan(TOUCH_TARGET);
      expect(group.overflowX).toBe("visible");
    }
  });

  test("Pass Through sees the resolved mode and an unstyled group wraps", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<any-select-button id="pt" aria-label="PT"></any-select-button>
       <any-select-button id="plain" aria-label="Plain" unstyled></any-select-button>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt [role='group']")).toHaveAttribute("data-mode", "mobile");
    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    const plain = await layout(page, "#plain");
    expect(plain.flexWrap).toBe("wrap");
    expect(plain.overflowX).toBe("visible");
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
