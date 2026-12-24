import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import {
  deviceModeOf,
  hasHorizontalScroll,
  setMobileContent,
  touchDrag,
} from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

/** Geometry of the slider `selector`: row, track and handle boxes. */
const geometry = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const root = document.querySelector(target)!.shadowRoot!;
    const box = (element: Element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height, cx: x + width / 2, cy: y + height / 2 };
    };
    const handles = [...root.querySelectorAll(".any-slider-handle")];
    return {
      row: box(root.querySelector(".any-slider")!),
      track: box(root.querySelector(".any-slider-track")!),
      handles: handles.map(box),
      ring: getComputedStyle(handles[0], "::before").content,
    };
  }, selector);

const value = (page: Page, selector: string) =>
  page.evaluate((target) => (document.querySelector(target) as any).value, selector);

const tooltips = (page: Page, selector: string) =>
  page.evaluate(
    (target) =>
      [...document.querySelector(target)!.shadowRoot!.querySelectorAll(".any-slider-tooltip")].map(
        (tip) => tip.textContent
      ),
    selector
  );

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await expect(page.locator("any-slider").first()).toHaveClass(/hydrated/);
  // Each slider that follows the page switches to its mobile layout (padding
  // around the track) a render after the page does; geometry measured before
  // that is stale, so a drag aimed at 80% of the desktop track lands on 81% of
  // the mobile one. Sliders with their own or an ancestor's device-mode keep it.
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll("any-slider")]
          .filter((slider) => !slider.closest("[device-mode]"))
          .every((slider) => slider.getAttribute("data-any-device-mode") === "mobile")
      )
    )
    .toBe(true);
};

test.describe("any-slider mobile", () => {
  test("uses a larger handle and a 44px tall row", async ({ page }) => {
    await setup(page, `<any-slider id="volume" value="40" aria-label="Volume"></any-slider>`);
    await expect.poll(() => deviceModeOf(page, "#volume")).toBe("mobile");
    const volume = await geometry(page, "#volume");
    expect(volume.handles[0].width).toBe(28);
    // The rem-based track leaves a sub-pixel remainder.
    expect(volume.row.height).toBeGreaterThanOrEqual(TOUCH_TARGET - 0.5);
    expect(volume.ring).toBe('""');
  });

  test("a tap on the track jumps there; a tap next to the handle grabs it", async ({ page }) => {
    await setup(page, `<any-slider id="volume" value="40" aria-label="Volume"></any-slider>`);
    const { track, handles } = await geometry(page, "#volume");
    // 18px beside the 28px handle: inside its 44px hit area, so it does not jump.
    await page.touchscreen.tap(handles[0].cx + 18, handles[0].cy);
    expect(await value(page, "#volume")).toBe(40);

    // 18px below the 5px track: inside the 44px row, so the track takes it.
    await page.touchscreen.tap(track.x + track.width * 0.75, track.cy + 18);
    await expect.poll(() => value(page, "#volume")).toBe(75);
  });

  test("a touch drag moves the handle, shows a bubble and does not scroll the page", async ({ page }) => {
    await setup(
      page,
      `<div style="height: 200px"></div>
       <any-slider id="volume" value="20" aria-label="Volume"></any-slider>
       <div style="height: 2000px"></div>`
    );
    const { track, handles } = await geometry(page, "#volume");
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await touchDrag(
      page,
      { x: handles[0].cx, y: handles[0].cy },
      // Mostly sideways with some vertical travel, which would scroll the page.
      { x: track.x + track.width * 0.8, y: handles[0].cy - 60 },
      // The bubble shows the value while the finger is still down.
      { whileDown: () => expect.poll(() => tooltips(page, "#volume")).toEqual(["80"]) }
    );
    expect(await value(page, "#volume")).toBe(80);
    // The bubble goes away when the finger lifts.
    await expect.poll(() => tooltips(page, "#volume")).toEqual([]);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  });

  test("range handles drag with touch and cannot cross", async ({ page }) => {
    await setup(page, `<any-slider id="price" range aria-label="Price"></any-slider>`);
    await page.evaluate(() => ((document.querySelector("#price") as any).value = [20, 60]));
    await expect.poll(() => value(page, "#price")).toEqual([20, 60]);
    const { track, handles } = await geometry(page, "#price");
    await touchDrag(page, { x: handles[1].cx, y: handles[1].cy }, { x: track.x + track.width * 0.9, y: handles[1].cy });
    expect(await value(page, "#price")).toEqual([20, 90]);
    // Dragging the start handle past the end stops at the end.
    await touchDrag(page, { x: handles[0].cx, y: handles[0].cy }, { x: track.x + track.width, y: handles[0].cy });
    expect(await value(page, "#price")).toEqual([90, 90]);
  });

  test("the keyboard still steps the value", async ({ page }) => {
    await setup(page, `<any-slider id="volume" value="40" aria-label="Volume"></any-slider>`);
    await page.locator("#volume .any-slider-handle").focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("End");
    expect(await value(page, "#volume")).toBe(100);
  });

  test("disabled and readonly sliders ignore taps and drags", async ({ page }) => {
    await setup(
      page,
      `<any-slider id="off" value="40" aria-label="Off" disabled></any-slider>
       <any-slider id="ro" value="40" aria-label="Read only" readonly></any-slider>`
    );
    for (const id of ["#off", "#ro"]) {
      const { track, handles } = await geometry(page, id);
      await page.touchscreen.tap(track.x + track.width * 0.9, track.cy);
      await touchDrag(page, { x: handles[0].cx, y: handles[0].cy }, { x: track.x + track.width * 0.1, y: handles[0].cy });
      expect(await value(page, id)).toBe(40);
      expect(await tooltips(page, id)).toEqual([]);
    }
  });

  test("the invalid state is announced", async ({ page }) => {
    await setup(
      page,
      `<any-slider id="age" value="10" aria-label="Age" invalid helper-text="Pick 18 or more."></any-slider>`
    );
    const handle = page.locator("#age .any-slider-handle");
    await expect(handle).toHaveAttribute("aria-invalid", "true");
    const describedBy = await handle.getAttribute("aria-describedby");
    await expect(page.locator(`#age #${describedBy}`)).toHaveText("Pick 18 or more.");
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-slider id="own" value="40" aria-label="Own" device-mode="desktop"></any-slider>
       <div device-mode="desktop"><any-slider id="inherited" value="40" aria-label="Inherited"></any-slider></div>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    expect((await geometry(page, "#own")).handles[0].width).toBe(20);
    expect((await geometry(page, "#inherited")).handles[0].width).toBe(20);
  });

  test("Pass Through sees the resolved mode; unstyled drops the hit area and the bubble", async ({ page }) => {
    await setup(
      page,
      `<any-slider id="pt" value="40" aria-label="PT"></any-slider>
       <any-slider id="plain" value="40" aria-label="Plain" unstyled></any-slider>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        handle: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt .any-slider-handle")).toHaveAttribute("data-mode", "mobile");

    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    const plain = await geometry(page, "#plain");
    expect(plain.ring).toBe("none");
    let during: (string | null)[] = ["unset"];
    await touchDrag(
      page,
      { x: plain.handles[0].cx, y: plain.handles[0].cy },
      { x: plain.track.x + plain.track.width * 0.7, y: plain.handles[0].cy },
      { whileDown: async () => void (during = await tooltips(page, "#plain")) }
    );
    expect(during).toEqual([]);
  });

  test("a range slider fits at 320px without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, `<any-slider id="price" range aria-label="Price" tooltip="always"></any-slider>`);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
