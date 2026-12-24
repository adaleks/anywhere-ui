import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;
const CITIES = ["Belgrade", "Novi Sad", "Nis", "Kragujevac", "Subotica", "Zrenjanin"];

const setup = async (page: Page, html: string, options: any[] = CITIES) => {
  await setMobileContent(page, html);
  await page.evaluate((items) => {
    (window as any).values = [];
    document.querySelectorAll("any-listbox").forEach((listbox: any) => {
      listbox.options = items.map((item) => ({ label: item, value: item }));
      listbox.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(`${listbox.id}:${JSON.stringify(event.detail.value)}`)
      );
    });
  }, options);
  await expect(page.locator("any-listbox").first()).toHaveClass(/hydrated/);
};

const row = (page: Page, id: string, label: string) =>
  page.locator(`#${id} .any-listbox-item[aria-label="${label}"]`);
const values = (page: Page) => page.evaluate(() => (window as any).values);
/** Whether the row draws a visible checkmark (its ::after has content and is visible). */
const checkmark = (page: Page, id: string, label: string) =>
  row(page, id, label).evaluate((item) => {
    const after = getComputedStyle(item, "::after");
    return after.content !== "none" && after.visibility === "visible" ? "visible" : "hidden";
  });
const background = (page: Page, id: string, label: string) =>
  row(page, id, label).evaluate((item) => getComputedStyle(item).backgroundColor);

test.describe("any-listbox mobile", () => {
  test("rows are touch-sized and the filter uses 16px text", async ({ page }) => {
    await setup(page, `<any-listbox id="city" filter></any-listbox>`);
    await expect.poll(() => deviceModeOf(page, "#city")).toBe("mobile");
    expect((await row(page, "city", "Nis").boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    const fontSize = await page
      .locator("#city .any-listbox-header input")
      .evaluate((input) => getComputedStyle(input).fontSize);
    expect(fontSize).toBe("16px");
  });

  test("a tap selects; the selected row gets a checkmark and no hover colour sticks", async ({ page }) => {
    await setup(page, `<any-listbox id="city"></any-listbox>`);
    const untouched = await background(page, "city", "Belgrade");
    await row(page, "city", "Nis").tap();
    await expect(row(page, "city", "Nis")).toHaveClass(/any-highlight/);
    expect(await values(page)).toEqual(['city:"Nis"']);
    expect(await checkmark(page, "city", "Nis")).toBe("visible");
    expect(await checkmark(page, "city", "Belgrade")).toBe("hidden");

    // Tapping another row moves the selection; the previous row looks untouched again.
    await row(page, "city", "Subotica").tap();
    await expect.poll(() => background(page, "city", "Nis")).toBe(untouched);
  });

  test("with checkboxes the whole row toggles and no checkmark is drawn", async ({ page }) => {
    await setup(page, `<any-listbox id="cities" multiple checkbox></any-listbox>`);
    await row(page, "cities", "Belgrade").tap();
    await row(page, "cities", "Nis").tap();
    await row(page, "cities", "Belgrade").tap();
    expect((await values(page)).at(-1)).toBe('cities:["Nis"]');
    expect(await checkmark(page, "cities", "Nis")).toBe("hidden");
    // The row is the checkbox's touch target: the box keeps its own size and
    // the row stays one touch target tall.
    const rowHeight = (await row(page, "cities", "Nis").boundingBox())!.height;
    expect(rowHeight).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(rowHeight).toBeLessThan(TOUCH_TARGET + 16);
  });

  test("the list stays keyboard reachable and rows announce their selection", async ({ page }) => {
    await setup(page, `<any-listbox id="city"></any-listbox>`);
    // One tab stop for the list; aria-activedescendant points at the active row.
    const list = page.locator("#city .any-listbox-list-wrapper");
    await list.focus();
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "city", "Novi Sad")).toHaveClass(/any-listbox-item-focus/);
    await expect(list).toHaveAttribute(
      "aria-activedescendant",
      (await row(page, "city", "Novi Sad").getAttribute("id"))!
    );
    await row(page, "city", "Novi Sad").tap();
    await expect(row(page, "city", "Novi Sad")).toHaveAttribute("aria-selected", "true");
    await expect(row(page, "city", "Belgrade")).toHaveAttribute("aria-selected", "false");
  });

  test("disabled and readonly lists ignore taps", async ({ page }) => {
    await setup(
      page,
      `<any-listbox id="off" disabled></any-listbox>
       <any-listbox id="ro" readonly></any-listbox>`
    );
    await row(page, "off", "Nis").tap({ force: true });
    await row(page, "ro", "Nis").tap({ force: true });
    expect(await values(page)).toEqual([]);
  });

  test("virtual scroll keeps working with the taller rows", async ({ page }) => {
    const many = Array.from({ length: 200 }, (_, index) => `City ${index + 1}`);
    await setup(page, `<any-listbox id="many" virtual-scroll scroller-height="300px"></any-listbox>`, many);
    const virtualRow = (label: string) =>
      page.locator("#many .any-listbox-item").filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) });
    await expect(virtualRow("City 1")).toBeVisible();
    expect((await virtualRow("City 1").boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // Scroll to the end in steps, as a finger would, so the clusters follow.
    const scroller = page.locator("#many .clusterize-scroll");
    for (let step = 0; step < 40; step++) {
      await scroller.evaluate((element) => (element.scrollTop += 600));
      await page.waitForTimeout(30);
    }
    await expect(virtualRow("City 200")).toBeVisible();
    // The last row is fully reachable: the taller rows did not cut it off.
    const last = (await virtualRow("City 200").boundingBox())!;
    const box = (await scroller.boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(box.y + box.height + 1);
    await virtualRow("City 200").tap();
    await expect.poll(async () => (await values(page)).at(-1)).toBe('many:"City 200"');
  });

  test("an own or inherited desktop mode keeps the theme sizes; PT sees the mode", async ({ page }) => {
    await setup(
      page,
      `<any-listbox id="own" device-mode="desktop"></any-listbox>
       <div device-mode="desktop"><any-listbox id="inherited"></any-listbox></div>
       <any-listbox id="pt"></any-listbox>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    expect((await row(page, "own", "Nis").boundingBox())!.height).toBeLessThan(TOUCH_TARGET);
    expect((await row(page, "inherited", "Nis").boundingBox())!.height).toBeLessThan(TOUCH_TARGET);

    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt .any-listbox")).toHaveAttribute("data-mode", "mobile");
  });

  test("unstyled drops the checkmark; 320px has no horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, `<any-listbox id="plain" unstyled filter></any-listbox>`);
    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    await row(page, "plain", "Nis").tap();
    // Row padding comes from the size tokens (kept by unstyled, as everywhere);
    // the mobile-only styling (checkmark, pressed colours) is dropped.
    await expect(page.locator("#plain .any-listbox")).not.toHaveClass(/any-listbox-checkmark/);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
