import { test as playwrightTest } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test as stencilTest } from "@stencil/playwright";

/**
 * Shared Playwright fixtures: every `*.e2e.ts` imports `test` from here (component
 * tests, `@stencil/playwright` with `page.setContent()`), or `appTest` for tests
 * that open showcase routes with `page.goto()`. `e2e-fixture.spec.ts` checks it.
 *
 * Slow frames (`E2E_SLOW_FRAMES=<ms>`, e.g. 50): every `requestAnimationFrame`
 * callback in the page runs that much later. Work a component defers to a frame
 * (rendering, a focus or a selection after an open, a measurement) then lands
 * after the input that follows it, which exposes races that a fast runner hides
 * (#358, #361). `npm run test:e2e:changed` runs the affected tests once this way.
 */
export const SLOW_FRAMES_MS = Math.max(0, Number(process.env.E2E_SLOW_FRAMES) || 0);

const slowFrames = (page: Page, delay: number) =>
  page.addInitScript((ms: number) => {
    const frame = window.requestAnimationFrame.bind(window);
    const cancelFrame = window.cancelAnimationFrame.bind(window);
    const pending = new Map<number, { timer: number; frame?: number }>();
    let nextId = 1;
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      const id = nextId++;
      const entry: { timer: number; frame?: number } = {
        timer: window.setTimeout(() => {
          entry.frame = frame((time) => {
            pending.delete(id);
            callback(time);
          });
        }, ms),
      };
      pending.set(id, entry);
      return id;
    };
    window.cancelAnimationFrame = (id: number) => {
      const entry = pending.get(id);
      if (!entry) return;
      window.clearTimeout(entry.timer);
      if (entry.frame !== undefined) cancelFrame(entry.frame);
      pending.delete(id);
    };
  }, delay);

/** Component tests: `@stencil/playwright`'s `test` (`page.setContent()`, `waitForChanges()`, ...). */
export const test = stencilTest.extend({
  page: async ({ page }, use) => {
    if (SLOW_FRAMES_MS) await slowFrames(page, SLOW_FRAMES_MS);
    await use(page);
  },
});

/** Showcase route tests: Playwright's own `test` (plain `page.goto()`). */
export const appTest = playwrightTest.extend({
  page: async ({ page }, use) => {
    if (SLOW_FRAMES_MS) await slowFrames(page, SLOW_FRAMES_MS);
    await use(page);
  },
});
