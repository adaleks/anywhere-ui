import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, settledBox, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const ITEMS = [
  { label: "Open" },
  { label: "Share", items: [{ label: "Email" }, { label: "Copy link" }] },
  { label: "Archive", disabled: true },
  { separator: true },
  { label: "Delete" },
];

const setup = async (page: Page, attributes = 'header="File actions"') => {
  await setMobileContent(
    page,
    `<div style="padding:2rem 1rem">
       <any-contextmenu id="cm" ${attributes}>
         <button id="row" style="display:block;width:100%;height:4rem">Roadmap.pdf</button>
       </any-contextmenu>
       <p>Opened <span id="count">0</span></p>
     </div>`
  );
  await expect(page.locator("#cm")).toHaveClass(/hydrated/);
  await page.evaluate((items) => {
    const contextmenu = document.querySelector("#cm") as any;
    contextmenu.items = items;
    const log = { selected: [], shown: 0, hidden: 0, leaked: [] };
    (window as any).log = log;
    contextmenu.addEventListener("aOnItemSelect", (event: CustomEvent) =>
      log.selected.push(event.detail.item.label)
    );
    contextmenu.addEventListener("aOnShow", () => log.shown++);
    contextmenu.addEventListener("aOnHide", () => log.hidden++);
    // the inner overlay's own events stay inside the context menu
    for (const name of ["aOnDismiss", "aOnShowStart", "aOnHideStart", "visibleChange"]) {
      contextmenu.addEventListener(name, () => log.leaked.push(name));
    }
    let opened = 0;
    document.querySelector("#row").addEventListener("click", () => {
      document.querySelector("#count").textContent = String(++opened);
    });
  }, ITEMS);
};

const sheet = (page: Page) => page.locator("#cm .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#cm .any-overlay-sheet-root");
const item = (page: Page, label: string) =>
  page.locator("#cm button.any-menu-item:not(.any-menu-back)", { hasText: label });
const back = (page: Page) => page.locator("#cm .any-menu-back");
const log = (page: Page) => page.evaluate(() => (window as any).log);

/** The deepest focused element: "row", "back:<label>" or an item label. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let active = document.activeElement as HTMLElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
    if (active?.id === "row") return "row";
    if (active?.classList.contains("any-menu-back")) return `back:${active.textContent.replace("‹", "").trim()}`;
    return active?.textContent?.replace("›", "").trim() ?? null;
  });

/** A finger resting on the element for `ms` without moving. */
const longPress = async (page: Page, selector: string, ms = 800) => {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`${selector} is not visible`);
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await touchDrag(page, point, point, { steps: 1, whileDown: () => page.waitForTimeout(ms) });
};

const open = async (page: Page) => {
  await longPress(page, "#row");
  await expect(sheet(page)).toBeVisible();
  // let the slide-up animation finish
  await page.waitForTimeout(400);
};

test.describe("any-contextmenu mobile", () => {
  test("a long press opens the actions in a sheet without pressing the trigger", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#cm")).toBe("mobile");
    await expect(page.locator("#cm .any-contextmenu-panel")).toHaveCount(0);

    await open(page);
    await expect(page.locator("#cm .any-overlay-sheet-title")).toHaveText("File actions");
    await expect(sheet(page)).toHaveAttribute("aria-modal", "true");
    await expect(page.locator("#cm .any-overlay-sheet-close")).toBeVisible();
    await expect.poll(() => focused(page)).toBe("Open");
    // the press stayed a press: the button under the finger did not activate
    await page.waitForTimeout(300);
    await expect(page.locator("#count")).toHaveText("0");
    await expect(sheet(page)).toBeVisible();
    expect((await log(page)).shown).toBe(1);

    // items are touch-sized
    const box = await item(page, "Open").boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  test("a command closes the sheet; submenus drill down", async ({ page }) => {
    await setup(page);
    await open(page);
    await item(page, "Share").tap();
    await expect(back(page)).toHaveText(/Share/);
    await item(page, "Copy link").tap();
    await expect(sheetRoot(page)).toHaveCount(0);
    const result = await log(page);
    expect(result.selected).toEqual(["Copy link"]);
    expect(result.hidden).toBe(1);
    expect(result.leaked).toEqual([]);
  });

  test("a tap keeps the trigger's action and a moving finger (a scroll) opens nothing", async ({ page }) => {
    await setup(page);
    await page.locator("#row").tap();
    await expect(page.locator("#count")).toHaveText("1");
    await page.waitForTimeout(700);
    await expect(sheetRoot(page)).toHaveCount(0);

    const box = await page.locator("#row").boundingBox();
    const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await touchDrag(page, from, { x: from.x, y: from.y + 60 }, {
      steps: 6,
      whileDown: () => page.waitForTimeout(700),
    });
    await page.waitForTimeout(200);
    await expect(sheetRoot(page)).toHaveCount(0);

    // after a long press the next tap presses the trigger again
    await open(page);
    await page.keyboard.press("Escape");
    await expect(sheetRoot(page)).toHaveCount(0);
    await page.waitForTimeout(500);
    await page.locator("#row").tap();
    await expect(page.locator("#count")).toHaveText("2");
  });

  test("a swipe down, the close button, the backdrop and Escape close it; it reopens at the root", async ({ page }) => {
    await setup(page);
    await open(page);
    await item(page, "Share").tap();
    await expect(back(page)).toHaveText(/Share/);
    const handle = await settledBox(page.locator("#cm .any-overlay-sheet-handle"));
    await touchDrag(
      page,
      { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 },
      { x: handle.x + handle.width / 2, y: handle.y + 400 },
      { steps: 10, whileDown: () => page.waitForTimeout(200) }
    );
    await expect(sheetRoot(page)).toHaveCount(0);

    await open(page);
    await expect(back(page)).toHaveCount(0);
    await expect(item(page, "Delete")).toBeVisible();
    await page.locator("#cm .any-overlay-sheet-close").tap();
    await expect(sheetRoot(page)).toHaveCount(0);

    await open(page);
    await page.locator("#cm .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expect(sheetRoot(page)).toHaveCount(0);

    await open(page);
    await page.keyboard.press("Escape");
    await expect(sheetRoot(page)).toHaveCount(0);
    const result = await log(page);
    expect(result.selected).toEqual([]);
    expect(result.leaked).toEqual([]);
    await expect(page.locator("#count")).toHaveText("0");
  });

  test("keyboard: Shift+F10 and the context menu key open the sheet", async ({ page }) => {
    await setup(page);
    await page.locator("#row").focus();
    await page.keyboard.press("Shift+F10");
    await expect(sheet(page)).toBeVisible();
    await expect.poll(() => focused(page)).toBe("Open");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => focused(page)).toBe("Share");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => focused(page)).toBe("Email");
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => focused(page)).toBe("Share");
    await page.keyboard.press("Escape");
    await expect(sheetRoot(page)).toHaveCount(0);
    await expect.poll(() => focused(page)).toBe("row");

    await page.keyboard.press("ContextMenu");
    await expect(sheet(page)).toBeVisible();
    await expect.poll(() => focused(page)).toBe("Open");
    await page.keyboard.press("Enter");
    await expect(sheetRoot(page)).toHaveCount(0);
    expect((await log(page)).selected).toEqual(["Open"]);
  });

  test("openAt() opens the sheet and close() closes it", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => (document.querySelector("#cm") as any).openAt(10, 10));
    await expect(sheet(page)).toBeVisible();
    await page.evaluate(() => (document.querySelector("#cm") as any).close());
    await expect(sheetRoot(page)).toHaveCount(0);
  });

  test("disabled: neither a long press, the keyboard nor openAt() opens it, and the trigger still works", async ({ page }) => {
    await setup(page, 'header="File actions" disabled');
    await longPress(page, "#row");
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);
    await page.locator("#row").focus();
    await page.keyboard.press("Shift+F10");
    await page.evaluate(() => (document.querySelector("#cm") as any).openAt(10, 10));
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);
    const before = Number(await page.locator("#count").textContent());
    await page.locator("#row").tap();
    await expect(page.locator("#count")).toHaveText(String(before + 1));

    // disabling an open sheet closes it
    await page.evaluate(() => ((document.querySelector("#cm") as any).disabled = false));
    await open(page);
    await page.evaluate(() => ((document.querySelector("#cm") as any).disabled = true));
    await expect(sheetRoot(page)).toHaveCount(0);
  });

  test("a disabled item does nothing", async ({ page }) => {
    await setup(page);
    await open(page);
    await expect(item(page, "Archive")).toBeDisabled();
    await item(page, "Archive").tap({ force: true });
    await page.waitForTimeout(200);
    expect((await log(page)).selected).toEqual([]);
    await expect(sheet(page)).toBeVisible();
  });

  test("switching the device mode moves between the sheet and the panel at the pointer", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.evaluate(() => ((document.querySelector("#cm") as any).deviceMode = "desktop"));
    await expect(sheetRoot(page)).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    await page.evaluate(() => (document.querySelector("#cm") as any).openAt(40, 60));
    const panel = page.locator("#cm .any-contextmenu-panel");
    await expect(panel).toBeVisible();
    await expect(page.locator("#cm .any-menu-back")).toHaveCount(0);

    await page.evaluate(() => ((document.querySelector("#cm") as any).deviceMode = "mobile"));
    await expect(page.locator("#cm .any-contextmenu-panel")).toHaveCount(0);
    await expect(sheetRoot(page)).toHaveCount(0);
    await open(page);
    await expect(back(page)).toHaveCount(0);
  });

  test("an external target opens the sheet on a long press", async ({ page }) => {
    await setMobileContent(
      page,
      `<div id="card" style="height:5rem;margin:2rem 1rem;border:1px solid">Card</div>
       <any-contextmenu id="cm" header="Card actions"></any-contextmenu>`
    );
    await expect(page.locator("#cm")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      const contextmenu = document.querySelector("#cm") as any;
      contextmenu.items = [{ label: "Pin" }, { label: "Remove" }];
      contextmenu.target = document.querySelector("#card");
    });
    await longPress(page, "#card");
    await expect(sheet(page)).toBeVisible();
    await expect(page.locator("#cm .any-overlay-sheet-title")).toHaveText("Card actions");
  });

  test("unstyled drops the mobile styles", async ({ page }) => {
    await setup(page, 'header="File actions" unstyled');
    await open(page);
    const background = await sheet(page).evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(background).toBe("rgba(0, 0, 0, 0)");
    const minHeight = await item(page, "Open").evaluate((element) => getComputedStyle(element).minHeight);
    expect(minHeight).not.toBe("44px");
  });

  test("320px: the open sheet fits without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
    await open(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
    const box = await sheet(page).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  });
});
