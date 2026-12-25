import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";
import { mockIconifyApi } from "../../../utils/test/iconify";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const ITEMS = [
  {
    label: "Open recent",
    items: [{ label: "Budget 2026" }, { label: "Roadmap" }],
  },
  {
    label: "Share",
    items: [
      { label: "Email" },
      { label: "Copy link" },
      { label: "Export", items: [{ label: "PDF" }, { label: "Spreadsheet" }] },
    ],
  },
  { separator: true },
  { label: "Settings with a long label that has to wrap on a narrow phone screen" },
  { label: "Archive", disabled: true },
];

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(page, `<any-menu id="menu" aria-label="Files" ${attributes}></any-menu>`);
  await expect(page.locator("#menu")).toHaveClass(/hydrated/);
  await page.evaluate((items) => {
    const menu = document.querySelector("#menu") as any;
    menu.items = items;
    (window as any).selected = [];
    menu.addEventListener("aOnItemSelect", (event: CustomEvent) =>
      (window as any).selected.push(event.detail.item.label)
    );
  }, ITEMS);
};

const item = (page: Page, label: string) =>
  page.locator("#menu button.any-menu-item:not(.any-menu-back)", { hasText: label });
const back = (page: Page) => page.locator("#menu .any-menu-back");
const list = (page: Page) => page.locator("#menu ul.any-menu-list");
const selected = (page: Page) => page.evaluate(() => (window as any).selected as string[]);

/** Text of the focused element inside the menu's shadow root. */
const focusedText = (page: Page) =>
  page.evaluate(() => {
    const active = document.querySelector("#menu")?.shadowRoot?.activeElement as HTMLElement;
    return active?.classList.contains("any-menu-back")
      ? `back:${active.textContent.replace("‹", "").trim()}`
      : (active?.textContent?.replace("›", "").trim() ?? null);
  });

test.describe("any-menu mobile", () => {
  test("Iconify icons render as inline SVG, also in a drilled-in submenu", async ({ page }) => {
    await mockIconifyApi(page);
    await setup(page);
    await page.evaluate(() => {
      (document.querySelector("#menu") as any).items = [
        { label: "Share", icon: "fa-solid:share", items: [{ label: "Email", icon: "fa-solid:envelope" }] },
        { label: "Settings", icon: "fa-solid:cog" },
      ];
    });
    await expect(page.locator('#menu .any-menu-icon svg path[data-icon-name="share"]')).toHaveCount(1);
    await expect(page.locator("#menu .any-menu-icon svg").first()).toBeVisible();
    await item(page, "Share").tap();
    await expect(page.locator('#menu .any-menu-icon svg path[data-icon-name="envelope"]')).toHaveCount(1);
    await expect(page.locator("#menu .any-menu-icon svg").first()).toBeVisible();
  });

  test("a submenu opens in place with a back item instead of a flyout", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#menu")).toBe("mobile");
    await expect(list(page)).toHaveCount(1);
    await expect(list(page)).toHaveAttribute("aria-orientation", "vertical");
    await expect(back(page)).toHaveCount(0);
    // touch-sized items
    const height = await item(page, "Share").evaluate((element) => element.getBoundingClientRect().height);
    expect(height).toBeGreaterThanOrEqual(44);

    await item(page, "Share").tap();
    // the submenu replaced the root list: one list, named by the submenu
    await expect(list(page)).toHaveCount(1);
    await expect(list(page)).toHaveAttribute("aria-label", "Share");
    await expect(page.locator("#menu .any-menu-submenu")).toHaveCount(0);
    await expect(back(page)).toHaveText(/Share/);
    await expect(back(page)).toHaveAttribute("aria-label", "Back: Share");
    await expect(item(page, "Email")).toBeVisible();
    await expect(item(page, "Open recent")).toHaveCount(0);

    await item(page, "Export").tap();
    await expect(back(page)).toHaveText(/Export/);
    await expect(item(page, "PDF")).toBeVisible();

    await back(page).tap();
    await expect(item(page, "Email")).toBeVisible();
    await back(page).tap();
    await expect(back(page)).toHaveCount(0);
    await expect(item(page, "Open recent")).toBeVisible();
    await expect(list(page)).toHaveAttribute("aria-label", "Files");
  });

  test("selecting an item emits aOnItemSelect and returns to the root items", async ({ page }) => {
    await setup(page);
    await item(page, "Share").tap();
    await item(page, "Copy link").tap();
    expect(await selected(page)).toEqual(["Copy link"]);
    await expect(back(page)).toHaveCount(0);
    await expect(item(page, "Share")).toBeVisible();
    // a submenu item itself is not selectable
    await item(page, "Open recent").tap();
    expect(await selected(page)).toEqual(["Copy link"]);
  });

  test("a tap elsewhere keeps the opened level", async ({ page }) => {
    await setup(page);
    await item(page, "Share").tap();
    const viewport = page.viewportSize();
    await page.touchscreen.tap(viewport.width / 2, viewport.height - 20);
    await page.waitForTimeout(200);
    await expect(back(page)).toBeVisible();
    await expect(item(page, "Email")).toBeVisible();
  });

  test("keyboard: ArrowRight opens, ArrowLeft and Escape return and focus the opener", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => (document.querySelector("#menu") as any).focusFirst());
    await expect.poll(() => focusedText(page)).toBe("Open recent");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => focusedText(page)).toBe("Share");

    await page.keyboard.press("ArrowRight");
    // the first item of the submenu, after the back item
    await expect.poll(() => focusedText(page)).toBe("Email");
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => focusedText(page)).toBe("back:Share");
    await page.keyboard.press("ArrowLeft");
    await expect(back(page)).toHaveCount(0);
    await expect.poll(() => focusedText(page)).toBe("Share");

    await page.keyboard.press("Enter");
    await expect.poll(() => focusedText(page)).toBe("Email");
    await page.keyboard.press("End");
    await expect.poll(() => focusedText(page)).toBe("Export");
    await page.keyboard.press("Enter");
    await expect.poll(() => focusedText(page)).toBe("PDF");
    await page.keyboard.press("Escape");
    await expect.poll(() => focusedText(page)).toBe("Export");
    await page.keyboard.press("Escape");
    await expect(back(page)).toHaveCount(0);
    await expect.poll(() => focusedText(page)).toBe("Share");

    // the back item works from the keyboard too
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => focusedText(page)).toBe("Email");
    await page.keyboard.press("Home");
    await expect.poll(() => focusedText(page)).toBe("back:Share");
    await page.keyboard.press(" ");
    await expect(back(page)).toHaveCount(0);
    await expect.poll(() => focusedText(page)).toBe("Share");
  });

  test("a disabled item stays disabled", async ({ page }) => {
    await setup(page);
    await expect(item(page, "Archive")).toBeDisabled();
    await item(page, "Archive").tap({ force: true });
    await page.waitForTimeout(200);
    expect(await selected(page)).toEqual([]);
  });

  test("switching the device mode moves between the drill-down and flyouts", async ({ page }) => {
    await setup(page);
    await item(page, "Share").tap();
    await page.evaluate(() => ((document.querySelector("#menu") as any).deviceMode = "desktop"));
    await expect.poll(() => deviceModeOf(page, "#menu")).toBe("desktop");
    // back to the root list, now with flyout submenus
    await expect(back(page)).toHaveCount(0);
    await item(page, "Share").tap();
    await expect(page.locator("#menu .any-menu-submenu")).toBeVisible();
    await expect(item(page, "Open recent")).toBeVisible();

    await page.evaluate(() => ((document.querySelector("#menu") as any).deviceMode = "mobile"));
    await expect(page.locator("#menu .any-menu-submenu")).toHaveCount(0);
    await expect(back(page)).toHaveCount(0);
    await item(page, "Share").tap();
    await expect(back(page)).toBeVisible();
  });

  test("a horizontal menu is vertical in mobile mode", async ({ page }) => {
    await setup(page, 'orientation="horizontal"');
    await expect(list(page)).toHaveAttribute("aria-orientation", "vertical");
    const [first, second] = await Promise.all([
      item(page, "Open recent").boundingBox(),
      item(page, "Share").boundingBox(),
    ]);
    expect(second.y).toBeGreaterThan(first.y);
    expect(second.x).toBe(first.x);
  });

  test("unstyled drops the mobile styles", async ({ page }) => {
    await setup(page, "unstyled");
    await item(page, "Share").tap();
    const styles = await back(page).evaluate((element) => ({
      border: getComputedStyle(element).borderBottomStyle,
      minHeight: getComputedStyle(element).minHeight,
    }));
    expect(styles.border).toBe("none");
    expect(styles.minHeight).not.toBe("44px");
  });

  test("320px: the menu fits and long labels wrap", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
    const box = await page.locator("#menu").boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const label = await item(page, "Settings with a long label").boundingBox();
    expect(label.x + label.width).toBeLessThanOrEqual(320);
    expect(label.height).toBeGreaterThan(44);
    await item(page, "Share").tap();
    await item(page, "Export").tap();
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
