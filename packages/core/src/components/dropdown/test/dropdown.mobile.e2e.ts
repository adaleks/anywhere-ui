import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, focusTrail, setMobileContent, trackFocus } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;
const CITIES = [
  "Belgrade",
  "Novi Sad",
  "Nis",
  "Kragujevac",
  "Subotica",
  "Zrenjanin",
  "Pancevo",
  "Cacak",
  "Kraljevo",
  "Smederevo",
  "Leskovac",
  "Valjevo",
];

const setup = async (page: Page, attributes = "", before = "") => {
  await setMobileContent(
    page,
    `${before}<any-dropdown id="city" placeholder="Select a city" header="Choose a city" ${attributes}></any-dropdown>
     <button id="after" type="button">After</button>`
  );
  await expect(page.locator("#city")).toHaveClass(/hydrated/);
  await page.evaluate((cities) => {
    const dropdown = document.querySelector("#city") as any;
    dropdown.options = cities.map((city) => ({ label: city, value: city }));
    (window as any).values = [];
    dropdown.addEventListener("valueChange", (event: CustomEvent) =>
      (window as any).values.push(event.detail.value)
    );
  }, CITIES);
};

const sheet = (page: Page) => page.locator("#city .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#city .any-overlay-sheet-root");
const option = (page: Page, label: string) =>
  page.locator(`#city .any-listbox-item[aria-label="${label}"]`);

const open = async (page: Page) => {
  await page.locator("#city .any-dropdown").tap();
  await expect(sheet(page)).toBeVisible();
  // Let the slide-in animation finish.
  await page.waitForTimeout(400);
};

/** Two frames after the sheet closed: the focus moves that finish the close are recorded. */
const settled = (page: Page) =>
  page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

const expectClosed = async (page: Page) => {
  await expect(sheetRoot(page)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (document.querySelector("#city") as any).visible)).toBe(false);
};

/** A touch swipe over the sheet handle through the DevTools protocol. */
const swipe = async (page: Page, distance: number) => {
  const handle = await page.locator("#city .any-overlay-sheet-handle").evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  });
  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [handle] });
  for (let step = 1; step <= 8; step++) {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: handle.x, y: handle.y + (distance * step) / 8 }],
    });
    await page.waitForTimeout(16);
  }
  // Hold before lifting: a fast flick leaves emulated Chromium in a fling that
  // swallows the next tap (also on a plain page). The distance alone dismisses.
  await page.waitForTimeout(200);
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach();
};

/** Whether focus is back on the dropdown (the host is the document's active element). */
const focusIsOnDropdown = (page: Page) =>
  page.evaluate(() => document.activeElement === document.querySelector("#city"));

test.describe("any-dropdown mobile", () => {
  test("opens a titled bottom sheet with touch-sized rows", async ({ page }) => {
    await setup(page);
    await expect.poll(() => deviceModeOf(page, "#city")).toBe("mobile");
    const trigger = await page.locator("#city .any-dropdown").boundingBox();
    expect(trigger!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);

    await open(page);
    await expect(sheet(page)).toHaveAttribute("role", "dialog");
    await expect(page.locator("#city .any-overlay-sheet-title")).toHaveText("Choose a city");
    await expect(page.locator("#city .any-overlay-sheet-close")).toBeVisible();
    const row = await option(page, "Belgrade").boundingBox();
    expect(row!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // The sheet replaces the anchored panel and its panelScrollHeight limit.
    expect((await sheet(page).boundingBox())!.height).toBeGreaterThan(200);
  });

  test("the sheet list is an ARIA listbox and a hardware keyboard selects (#306)", async ({ page }) => {
    await setup(page);
    await open(page);
    const list = page.locator("#city .any-listbox-list-wrapper");
    await expect(list).toHaveAttribute("role", "listbox");
    await expect(option(page, "Nis")).toHaveAttribute("role", "option");
    await list.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expectClosed(page);
    expect(await page.evaluate(() => (window as any).values)).toEqual(["Nis"]);
    await expect(page.locator("#city .any-dropdown-label")).toHaveText("Nis");
  });

  test("a tapped option is selected, closes the sheet and is checked on reopen", async ({ page }) => {
    await setup(page);
    await open(page);
    await option(page, "Valjevo").tap();
    await expectClosed(page);
    expect(await page.evaluate(() => (window as any).values)).toEqual(["Valjevo"]);
    await expect(page.locator("#city .any-dropdown-label")).toHaveText("Valjevo");

    await open(page);
    const selected = option(page, "Valjevo");
    await expect(selected).toHaveClass(/any-highlight/);
    const checkmark = await selected.evaluate((item) => getComputedStyle(item, "::after").visibility);
    expect(checkmark).toBe("visible");
    // The sheet scrolled to the selected option, the last one.
    const content = await page.locator("#city .any-overlay-sheet-content").boundingBox();
    const row = await selected.boundingBox();
    expect(row!.y).toBeGreaterThanOrEqual(content!.y - 1);
    expect(row!.y + row!.height).toBeLessThanOrEqual(content!.y + content!.height + 1);
  });

  test("a chosen option returns the focus to the combobox once, without the keyboard (#460)", async ({ page }) => {
    await setup(page);
    await open(page);
    await trackFocus(page);
    await option(page, "Nis").tap();
    await expectClosed(page);
    await settled(page);
    const trail = await focusTrail(page);
    // the on-screen keyboard neither flashes nor stays
    expect(trail.filter((step) => step.raisesKeyboard)).toEqual([]);
    // one move out of the sheet, to the combobox the sheet opened from
    expect(trail.filter((step) => !step.inSheet).map((step) => step.element)).toEqual(["ANY-DROPDOWN>DIV"]);
  });

  test("the filter stays at the top and filters the options", async ({ page }) => {
    await setup(page, "filter");
    await open(page);
    const filter = page.locator("#city .any-listbox-header input");
    await filter.tap();
    await page.keyboard.type("Nov");
    await expect(page.locator("#city .any-listbox-item")).toHaveCount(1);
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Backspace");
    await expect(page.locator("#city .any-listbox-item")).toHaveCount(CITIES.length);

    await page.locator("#city .any-overlay-sheet-content").evaluate((content) => (content.scrollTop = content.scrollHeight));
    const header = await page.locator("#city .any-listbox-header").boundingBox();
    const content = await page.locator("#city .any-overlay-sheet-content").boundingBox();
    expect(Math.abs(header!.y - content!.y)).toBeLessThanOrEqual(2);
  });

  test("backdrop, swipe, Escape and the close button close it and restore focus", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.locator("#city .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expectClosed(page);
    await expect.poll(() => focusIsOnDropdown(page)).toBe(true);

    await open(page);
    await swipe(page, 260);
    await expectClosed(page);

    await open(page);
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect.poll(() => focusIsOnDropdown(page)).toBe(true);

    await open(page);
    await page.locator("#city .any-overlay-sheet-close").tap();
    await expectClosed(page);
    expect(await page.evaluate(() => (window as any).values)).toEqual([]);
  });

  test("a mouse click on the close button closes the sheet", async ({ page }) => {
    // A mouse press on the header starts a drag with pointer capture; it must
    // not swallow the click on the close button.
    await setup(page);
    await page.locator("#city .any-dropdown").tap();
    await expect(sheet(page)).toBeVisible();
    await page.waitForTimeout(400);
    await page.locator("#city .any-overlay-sheet-close").click();
    await expectClosed(page);
  });

  test("disabled and readonly block opening from every entry point", async ({ page }) => {
    await setup(page, "disabled");
    await page.locator("#city .any-dropdown").tap({ force: true });
    await page.evaluate(() => (document.querySelector("#city") as any).open());
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    await page.evaluate(() => {
      const dropdown = document.querySelector("#city") as any;
      dropdown.disabled = false;
      dropdown.readonly = true;
    });
    await page.locator("#city .any-dropdown").tap();
    await page.evaluate(() => (document.querySelector("#city") as any).open());
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    // Disabling an open dropdown closes its sheet.
    await page.evaluate(() => ((document.querySelector("#city") as any).readonly = false));
    await open(page);
    await page.evaluate(() => ((document.querySelector("#city") as any).disabled = true));
    await expectClosed(page);
  });

  test("fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, "filter");
    await open(page);
    const box = await sheet(page).boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("Pass Through reaches the sheet and unstyled drops the touch styling", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      (document.querySelector("#city") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
        sheetHeader: { class: "my-sheet-header" },
        backdrop: { style: { background: "rgb(0, 0, 255)" } },
      };
    });
    await expect(page.locator("#city .any-dropdown")).toHaveAttribute("data-mode", "mobile");
    await open(page);
    await expect(page.locator("#city .any-overlay-sheet-header")).toHaveClass(/my-sheet-header/);
    const backdrop = await page.locator("#city .any-overlay-backdrop").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(backdrop).toBe("rgb(0, 0, 255)");
    await page.keyboard.press("Escape");
    await expectClosed(page);

    await page.evaluate(() => ((document.querySelector("#city") as any).unstyled = true));
    await expect(page.locator("#city")).toHaveClass(/any-unstyled/);
    await open(page);
    await expect(page.locator("#city any-overlay")).toHaveClass(/any-unstyled/);
    const trigger = await page.locator("#city .any-dropdown-trigger").evaluate((el) => el.getBoundingClientRect().width);
    expect(trigger).toBeLessThan(TOUCH_TARGET);
  });

  test("an own or inherited desktop mode keeps the anchored panel", async ({ page }) => {
    await setup(page, "", "");
    await page.evaluate(() => ((document.querySelector("#city") as any).deviceMode = "desktop"));
    await expect(page.locator("#city")).toHaveAttribute("data-any-device-mode", "desktop");
    await page.locator("#city .any-dropdown").tap();
    await expect(option(page, "Belgrade")).toBeVisible();
    await expect(sheetRoot(page)).toHaveCount(0);
  });

  test("the sheet scrolls the list (no 200px box) and a virtual list fills it", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await setup(page);
    await open(page);
    const nested = await page.evaluate(() => {
      const wrapper = document
        .querySelector("#city")!
        .shadowRoot!.querySelector("any-listbox")!
        .shadowRoot!.querySelector(".any-listbox-list-wrapper") as HTMLElement;
      return wrapper.scrollHeight > wrapper.clientHeight + 1;
    });
    expect(nested).toBe(false);
    await page.keyboard.press("Escape");
    await expectClosed(page);

    await page.evaluate(() => {
      const dropdown = document.querySelector("#city") as any;
      dropdown.virtualScroll = true;
      dropdown.options = Array.from({ length: 500 }, (_, i) => ({ label: `City ${i + 1}`, value: i + 1 }));
    });
    await open(page);
    const layout = await page.evaluate(() => {
      const root = document.querySelector("#city")!.shadowRoot!;
      const sheet = root
        .querySelector("any-overlay")!
        .shadowRoot!.querySelector(".any-overlay-sheet")!
        .getBoundingClientRect();
      const scroller = root
        .querySelector("any-listbox")!
        .shadowRoot!.querySelector(".clusterize-scroll") as HTMLElement;
      return { sheet: sheet.height, scroller: scroller.clientHeight };
    });
    expect(layout.sheet).toBeGreaterThan(640 * 0.8);
    expect(layout.scroller).toBeGreaterThan(300);
  });
});
