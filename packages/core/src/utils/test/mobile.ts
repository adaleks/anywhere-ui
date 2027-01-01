import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

/**
 * Helpers for `test/<name>.mobile.e2e.ts` files, which run in the "mobile"
 * Playwright project (an emulated phone with touch input).
 */

/**
 * Loads `html` with the global theme stylesheet and puts the page in `auto` device mode.
 *
 * A component that rendered before the switch follows the page one render later, and its
 * mobile layout (touch sizes, padding) comes from its host's `data-any-device-mode`, so this
 * also waits until every `any-*` element that follows the page (no `device-mode` on itself or
 * an ancestor) reports `mobile`: a size measured right after `hydrated` is then the mobile one.
 * An element that hydrates later starts in the mobile mode.
 */
export const setMobileContent = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  await page.waitForFunction(() => typeof (window as any).AnywhereUI?.setDeviceMode === "function");
  await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("auto"));
  await page.waitForFunction(
    () => document.documentElement.getAttribute("data-any-device-mode") === "mobile"
  );
  await page.waitForFunction(() =>
    // Array.from: this module is part of the library build, whose lib has no DOM iterables
    Array.from(document.querySelectorAll("[data-any-device-mode]"))
      .filter((element) => element.tagName.startsWith("ANY-") && !element.closest("[device-mode]"))
      .every((element) => element.getAttribute("data-any-device-mode") === "mobile")
  );
};

/** The resolved device mode of an element (`data-any-device-mode`). */
export const deviceModeOf = (page: Page, selector: string) =>
  page.evaluate(
    (target) => document.querySelector(target)?.getAttribute("data-any-device-mode") ?? null,
    selector
  );

/**
 * Taps `offset` px above the top edge of the element matched by `selector`
 * (shadow roots are pierced), horizontally centred: a tap on the touch hit area
 * that surrounds a small control without touching the control itself.
 */
export const tapAbove = async (page: Page, selector: string, offset: number) => {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`${selector} is not visible`);
  await page.touchscreen.tap(box.x + box.width / 2, box.y - offset);
};

/** Whether the page scrolls horizontally (content wider than the viewport). */
export const hasHorizontalScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

type Point = { x: number; y: number };

/**
 * Drags a finger from `from` to `to` with real touch events (Chromium DevTools
 * protocol), so the component sees `pointerType: "touch"` and the browser
 * applies `touch-action`. `whileDown` runs before the finger lifts.
 */
export const touchDrag = async (
  page: Page,
  from: Point,
  to: Point,
  options: { steps?: number; whileDown?: () => Promise<void> } = {}
) => {
  const steps = options.steps ?? 8;
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, point?: Point) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: point ? [{ x: point.x, y: point.y }] : [],
    } as any);
  await touch("touchStart", from);
  for (let step = 1; step <= steps; step++) {
    await touch("touchMove", {
      x: from.x + ((to.x - from.x) * step) / steps,
      y: from.y + ((to.y - from.y) * step) / steps,
    });
  }
  if (options.whileDown) await options.whileDown();
  await touch("touchEnd");
  await cdp.detach();
};

/**
 * The bounding box of `locator` once it stopped moving: a bottom sheet follows
 * its content height (a drill-down, a filter), so a gesture aimed at a box
 * measured while it still resizes misses.
 */
export const settledBox = async (locator: Locator) => {
  let previous = "";
  await expect
    .poll(
      async () => {
        const box = JSON.stringify(await locator.boundingBox());
        const settled = box === previous;
        previous = box;
        return settled;
      },
      { intervals: [100] }
    )
    .toBe(true);
  return locator.boundingBox();
};

/** One element the focus moved to, as `focusTrail()` reports it. */
export interface FocusStep {
  /** `ANY-DROPDOWN>DIV`: the tag of the shadow host around the element, then its own tag. */
  element: string;
  /** Whether it is inside an `any-overlay` (the sheet), across slots and shadow roots. */
  inSheet: boolean;
  /** Whether a phone raises its on-screen keyboard for it (an editable text field). */
  raisesKeyboard: boolean;
}

/**
 * Starts recording every element the focus moves to (the deepest one, inside shadow roots),
 * checked on every frame, so a move the component makes and undoes within a few frames is
 * recorded too. Read the moves with `focusTrail()`; calling it again starts a new recording.
 */
export const trackFocus = (page: Page) =>
  page.evaluate(() => {
    const win = window as any;
    win.__anyFocusTrail = [];
    // a later call restarts the recording: the earlier loop stops
    const run = (win.__anyFocusRun = (win.__anyFocusRun ?? 0) + 1);
    const deepActive = () => {
      let active = document.activeElement as HTMLElement | null;
      while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
      return active;
    };
    const inOverlay = (element: Node) => {
      let node: Node | null = element;
      while (node) {
        if ((node as Element).tagName === "ANY-OVERLAY") return true;
        node = (node as Element).assignedSlot ?? node.parentNode ?? (node as ShadowRoot).host ?? null;
      }
      return false;
    };
    const raisesKeyboard = (element: HTMLElement) => {
      if (element.isContentEditable) return true;
      if (element.tagName === "TEXTAREA") return !(element as HTMLTextAreaElement).readOnly && element.inputMode !== "none";
      if (element.tagName !== "INPUT") return false;
      const input = element as HTMLInputElement;
      const text = !["button", "checkbox", "color", "file", "hidden", "image", "radio", "range", "reset", "submit"].includes(input.type);
      return text && !input.readOnly && input.inputMode !== "none";
    };
    let last: HTMLElement | null = deepActive();
    const tick = () => {
      if (win.__anyFocusRun !== run) return;
      const active = deepActive();
      if (active !== last) {
        last = active;
        if (active && active !== document.body) {
          const host = (active.getRootNode() as ShadowRoot).host;
          win.__anyFocusTrail.push({
            element: `${host ? `${host.tagName}>` : ""}${active.tagName}`,
            inSheet: inOverlay(active),
            raisesKeyboard: raisesKeyboard(active),
          });
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

/** The elements the focus moved to since `trackFocus()` or the last call (which clears them). */
export const focusTrail = (page: Page): Promise<FocusStep[]> =>
  page.evaluate(() => (window as any).__anyFocusTrail.splice(0));
