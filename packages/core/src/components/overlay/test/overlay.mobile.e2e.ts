import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const markup = (attributes = "") => `
  <div id="topbar" style="position: fixed; top: 0; left: 0; right: 0; height: 3rem; z-index: 1100; background: #222;"></div>
  <main style="padding: 5rem 1rem; height: 200vh;">
    <button id="trigger" type="button">Open</button>
    <any-overlay header="Choose a city" ${attributes}>
      <div class="list">
        <button type="button" class="item" id="first">Belgrade</button>
        <button type="button" class="item">Novi Sad</button>
        <button type="button" class="item" id="last">Nis</button>
      </div>
    </any-overlay>
  </main>`;

/** Wires the overlay like an owner component: dismiss requests close it. */
const setup = async (page: Page, attributes = "") => {
  await setMobileContent(page, markup(attributes));
  await expect(page.locator("any-overlay")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    const overlay = document.querySelector("any-overlay") as any;
    (window as any).dismissals = [];
    (window as any).events = [];
    overlay.addEventListener("aOnDismiss", (event: CustomEvent) => {
      (window as any).dismissals.push(event.detail.reason);
      overlay.visible = false;
    });
    for (const name of ["aOnShowStart", "aOnShow", "aOnHideStart", "aOnHide"]) {
      overlay.addEventListener(name, () => (window as any).events.push(name));
    }
  });
};

const open = async (page: Page) => {
  await page.evaluate(() => {
    (document.querySelector("#trigger") as HTMLElement).focus();
    (document.querySelector("any-overlay") as any).visible = true;
  });
  await expect(page.locator(".any-overlay-sheet-root")).toHaveAttribute("data-any-overlay-state", "open");
  await page.waitForTimeout(260);
};

const sheetState = (page: Page) =>
  page.evaluate(() => {
    const overlay = document.querySelector("any-overlay")!;
    const root = overlay.shadowRoot!.querySelector(".any-overlay-sheet-root") as HTMLElement | null;
    const sheet = overlay.shadowRoot!.querySelector(".any-overlay-sheet") as HTMLElement | null;
    const rect = sheet?.getBoundingClientRect();
    let active: Element | null = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return {
      mode: overlay.getAttribute("data-any-device-mode"),
      state: root?.getAttribute("data-any-overlay-state") ?? null,
      role: sheet?.getAttribute("role") ?? null,
      modal: sheet?.getAttribute("aria-modal") ?? null,
      label: sheet?.getAttribute("aria-labelledby")
        ? overlay.shadowRoot!.getElementById(sheet.getAttribute("aria-labelledby")!)?.textContent
        : null,
      top: rect?.top ?? null,
      bottom: rect?.bottom ?? null,
      width: rect?.width ?? null,
      height: rect?.height ?? null,
      viewport: { width: innerWidth, height: innerHeight },
      scrollWidth: document.documentElement.scrollWidth,
      bodyOverflow: document.body.style.overflow,
      zIndex: root ? Number(getComputedStyle(root).zIndex) : null,
      background: sheet ? getComputedStyle(sheet).backgroundColor : null,
      active: active?.id || active?.className || active?.tagName || null,
      dismissals: (window as any).dismissals,
      events: (window as any).events,
    };
  });

/**
 * A touch swipe over the sheet handle through the DevTools protocol; a
 * positive distance drags down. `hold` pauses before lifting the finger, so the
 * release is a slow drag rather than a flick.
 */
const swipe = async (page: Page, distance: number, hold = 0, steps = 8) => {
  const handle = await page.locator("any-overlay").evaluate((overlay) => {
    const rect = overlay.shadowRoot!.querySelector(".any-overlay-sheet-handle")!.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  });
  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [handle] });
  for (let step = 1; step <= steps; step++) {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: handle.x, y: handle.y + (distance * step) / steps }],
    });
    await page.waitForTimeout(16);
  }
  if (hold) await page.waitForTimeout(hold);
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach();
};

test.describe("any-overlay mobile", () => {
  test("opens as an accessible bottom sheet above the page", async ({ page }) => {
    await setup(page);
    await open(page);
    const state = await sheetState(page);
    expect(state.mode).toBe("mobile");
    expect(state.role).toBe("dialog");
    expect(state.modal).toBe("true");
    expect(state.label).toBe("Choose a city");
    expect(Math.abs(state.bottom! - state.viewport.height)).toBeLessThanOrEqual(1);
    expect(state.width).toBe(state.viewport.width);
    expect(state.zIndex).toBeGreaterThan(1100);
    expect(state.bodyOverflow).toBe("hidden");
    expect(state.active).toContain("any-overlay-sheet");
    expect(state.events).toEqual(["aOnShowStart", "aOnShow"]);
  });

  test("a backdrop tap dismisses it and restores focus", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.locator("any-overlay").evaluate((overlay) => {
      (overlay.shadowRoot!.querySelector(".any-overlay-backdrop") as HTMLElement).dataset.test = "backdrop";
    });
    await page.touchscreen.tap(200, 20);
    await expect(page.locator(".any-overlay-sheet-root")).toHaveCount(0);
    const state = await sheetState(page);
    expect(state.dismissals).toEqual(["backdrop"]);
    expect(state.active).toBe("trigger");
    expect(state.bodyOverflow).toBe("");
    expect(state.events).toEqual(["aOnShowStart", "aOnShow", "aOnHideStart", "aOnHide"]);
  });

  test("Escape dismisses it", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.keyboard.press("Escape");
    await expect(page.locator(".any-overlay-sheet-root")).toHaveCount(0);
    expect((await sheetState(page)).dismissals).toEqual(["escape"]);
  });

  test("a swipe down dismisses it, a short drag snaps back", async ({ page }) => {
    await setup(page);
    await open(page);
    await swipe(page, 12);
    await page.waitForTimeout(300);
    let state = await sheetState(page);
    expect(state.dismissals).toEqual([]);
    expect(Math.abs(state.bottom! - state.viewport.height)).toBeLessThanOrEqual(1);

    await swipe(page, 220);
    await expect(page.locator(".any-overlay-sheet-root")).toHaveCount(0);
    state = await sheetState(page);
    expect(state.dismissals).toEqual(["swipe"]);
  });

  test("dragging resizes it between the content and the full height (#318)", async ({ page }) => {
    await setup(page);
    await open(page);
    const settle = async () => {
      await page.waitForTimeout(350);
      return sheetState(page);
    };
    const initial = await sheetState(page);
    // The full height leaves 3rem above the sheet (its max-height).
    const fullTop = 48;

    // A slow drag up past the middle expands it, and it stays expanded.
    await swipe(page, -400, 150);
    let state = await settle();
    expect(state.top!).toBeCloseTo(fullTop, -0.5);
    expect(Math.abs(state.bottom! - state.viewport.height)).toBeLessThanOrEqual(1);

    // A slow drag down from the full height returns to the content height, not closed.
    await swipe(page, 150, 150);
    state = await settle();
    expect(Math.abs(state.height! - initial.height!)).toBeLessThanOrEqual(1);
    expect(state.dismissals).toEqual([]);

    // A short drag up snaps back to the content height.
    await swipe(page, -40, 150);
    state = await settle();
    expect(Math.abs(state.height! - initial.height!)).toBeLessThanOrEqual(1);

    // A quick flick up expands, a quick flick down collapses without closing.
    await swipe(page, -60, 0, 1);
    state = await settle();
    expect(state.top!).toBeCloseTo(fullTop, -0.5);
    await swipe(page, 60, 0, 1);
    state = await settle();
    expect(Math.abs(state.height! - initial.height!)).toBeLessThanOrEqual(1);
    expect(state.dismissals).toEqual([]);

    // Expanded, then closed: the next opening starts at the content height.
    await swipe(page, -400, 150);
    await settle();
    await page.evaluate(() => ((document.querySelector("any-overlay") as any).visible = false));
    await expect(page.locator(".any-overlay-sheet-root")).toHaveCount(0);
    await open(page);
    state = await sheetState(page);
    expect(Math.abs(state.height! - initial.height!)).toBeLessThanOrEqual(1);

    // From the content height a drag down dismisses it.
    await swipe(page, 220, 150);
    await expect(page.locator(".any-overlay-sheet-root")).toHaveCount(0);
    expect((await sheetState(page)).dismissals).toEqual(["swipe"]);
  });

  test("a sheet whose content fills the screen has no taller height", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      const list = document.querySelector("any-overlay .list")!;
      for (let index = 0; index < 60; index++) {
        const item = document.createElement("button");
        item.className = "item";
        item.style.display = "block";
        item.textContent = `City ${index}`;
        list.append(item);
      }
    });
    await open(page);
    const initial = await sheetState(page);
    expect(initial.top!).toBeCloseTo(48, -0.5);
    await swipe(page, -200, 150);
    await page.waitForTimeout(350);
    const state = await sheetState(page);
    expect(Math.abs(state.height! - initial.height!)).toBeLessThanOrEqual(1);
    expect(Math.abs(state.bottom! - state.viewport.height)).toBeLessThanOrEqual(1);
    expect(state.dismissals).toEqual([]);
  });

  test("traps Tab inside the sheet, including slotted content", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.keyboard.press("Tab");
    expect((await sheetState(page)).active).toBe("first");
    await page.keyboard.press("Shift+Tab");
    expect((await sheetState(page)).active).toBe("last");
    await page.keyboard.press("Tab");
    expect((await sheetState(page)).active).toBe("first");
  });

  test("full screen covers the viewport and closes from its button", async ({ page }) => {
    await setup(page, `mobile-presentation="fullscreen"`);
    await open(page);
    const state = await sheetState(page);
    expect(state.top).toBe(0);
    expect(state.height).toBe(state.viewport.height);
    await page.locator("any-overlay").evaluate((overlay) =>
      (overlay.shadowRoot!.querySelector(".any-overlay-sheet-close") as HTMLElement).click()
    );
    await expect(page.locator(".any-overlay-sheet-root")).toHaveCount(0);
    expect((await sheetState(page)).dismissals).toEqual(["close"]);
  });

  test("fits a 320px screen without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    await open(page);
    const state = await sheetState(page);
    expect(state.width).toBe(320);
    expect(state.scrollWidth).toBeLessThanOrEqual(320);
  });

  test("unstyled drops the look and keeps the behaviour", async ({ page }) => {
    await setup(page, "unstyled");
    await open(page);
    const state = await sheetState(page);
    expect(state.background).toBe("rgba(0, 0, 0, 0)");
    expect(Math.abs(state.bottom! - state.viewport.height)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(page.locator(".any-overlay-sheet-root")).toHaveCount(0);
  });

  test("deviceMode=desktop keeps the anchored panel on a phone", async ({ page }) => {
    await setup(page, `device-mode="desktop"`);
    await page.evaluate(() => {
      const overlay = document.querySelector("any-overlay") as any;
      overlay.target = document.querySelector("#trigger");
      overlay.visible = true;
    });
    await expect(page.locator("any-overlay .any-overlay")).toBeVisible();
    await expect(page.locator(".any-overlay-sheet-root")).toHaveCount(0);
    expect(await page.locator("any-overlay").getAttribute("data-any-device-mode")).toBe("desktop");
  });
});
