import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const LONG_CONTENT = Array.from(
  { length: 30 },
  (_, index) => `<p>Paragraph ${index + 1} of the terms.</p>`
).join("");

const setup = async (page: Page, attributes = "", content = "<p>Update your details.</p>") => {
  await setMobileContent(
    page,
    `<button id="opener" type="button" onclick="document.querySelector('#dialog').visible = true">Open</button>
     <any-dialog id="dialog" header="Edit profile" ${attributes}>
       <any-input-text id="name" placeholder="Name"></any-input-text>
       ${content}
       <div slot="footer">
         <any-button id="cancel" label="Cancel" style-class="any-button-text"></any-button>
         <any-button id="save" label="Save"></any-button>
       </div>
     </any-dialog>`
  );
  await expect(page.locator("#dialog")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    const dialog = document.querySelector("#dialog") as any;
    (window as any).events = [];
    for (const name of ["visibleChange", "aOnShow", "aOnHide", "aOnDismiss"]) {
      dialog.addEventListener(name, (event: CustomEvent) =>
        (window as any).events.push(`${name}:${JSON.stringify(event.detail ?? null)}`)
      );
    }
  });
};

const sheet = (page: Page) => page.locator("#dialog .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#dialog .any-overlay-sheet-root");
const footer = (page: Page) => page.locator("#dialog .any-overlay-sheet-footer");
const events = (page: Page) => page.evaluate(() => (window as any).events as string[]);
const isVisible = (page: Page) =>
  page.evaluate(() => (document.querySelector("#dialog") as any).visible as boolean);

const open = async (page: Page) => {
  await page.locator("#opener").tap();
  await expect(sheet(page)).toBeVisible();
  // Let the slide-in animation finish.
  await page.waitForTimeout(400);
};

const expectClosed = async (page: Page) => {
  await expect(sheetRoot(page)).toHaveCount(0);
  expect(await isVisible(page)).toBe(false);
};

/** A touch swipe over the sheet handle through the DevTools protocol. */
const swipe = async (page: Page, distance: number) => {
  const handle = await page.locator("#dialog .any-overlay-sheet-handle").evaluate((element) => {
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
  // swallows the next tap. The distance alone dismisses.
  await page.waitForTimeout(200);
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach();
};

/** Whether the focused element is the opener button. */
const focusIsOnOpener = (page: Page) =>
  page.evaluate(() => document.activeElement === document.querySelector("#opener"));

/** Whether focus is inside the dialog (its host or its slotted content). */
const focusIsInDialog = (page: Page) =>
  page.evaluate(() => {
    const dialog = document.querySelector("#dialog");
    const active = document.activeElement;
    return !!active && (active === dialog || dialog.contains(active));
  });

/** Bottom edge of the sheet, rounded to whole pixels. */
const sheetBottom = async (page: Page) => {
  const box = await sheet(page).boundingBox();
  return box ? Math.round(box.y + box.height) : null;
};

test.describe("any-dialog mobile", () => {
  test("opens a bottom sheet with the header, close button and a pinned footer", async ({ page }) => {
    await setup(page);
    await expect.poll(() => deviceModeOf(page, "#dialog")).toBe("mobile");
    await open(page);
    await expect(page.locator("#dialog .any-overlay-sheet-title")).toHaveText("Edit profile");
    await expect(page.locator("#dialog .any-overlay-sheet-close")).toBeVisible();
    await expect(footer(page)).toBeVisible();
    await expect(page.locator("#dialog #save")).toBeVisible();
    // The sheet sits at the bottom edge and spans the width of the phone.
    const viewport = page.viewportSize();
    // Wait for the open animation to settle before measuring.
    await expect.poll(() => sheetBottom(page)).toBe(viewport.height);
    const box = await sheet(page).boundingBox();
    expect(Math.round(box.width)).toBe(viewport.width);
    // The sheet is a modal dialog named by the header.
    await expect(sheet(page)).toHaveAttribute("role", "dialog");
    await expect(sheet(page)).toHaveAttribute("aria-modal", "true");
    // The page is locked behind it.
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await expect.poll(() => events(page)).toEqual(["aOnShow:null"]);
  });

  test("the close button, swipe, backdrop and Escape close it and restore focus", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.locator("#dialog .any-overlay-sheet-close").tap();
    await expectClosed(page);
    await expect.poll(() => focusIsOnOpener(page)).toBe(true);

    await open(page);
    await swipe(page, 300);
    await expectClosed(page);

    await open(page);
    await page.locator("#dialog .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expectClosed(page);

    await open(page);
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect.poll(() => focusIsOnOpener(page)).toBe(true);

    // One visibleChange per close; the inner overlay's events stay inside.
    const log = await events(page);
    expect(log.filter((entry) => entry === "visibleChange:false")).toHaveLength(4);
    expect(log.filter((entry) => entry.startsWith("aOnDismiss"))).toHaveLength(0);
  });

  test("follows closable, dismissableMask and closeOnEscape", async ({ page }) => {
    await setup(page, 'closable="false" dismissable-mask="false" close-on-escape="false"');
    await open(page);
    await expect(page.locator("#dialog .any-overlay-sheet-close")).toHaveCount(0);
    await page.locator("#dialog .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await page.keyboard.press("Escape");
    await swipe(page, 300);
    await page.waitForTimeout(500);
    expect(await isVisible(page)).toBe(true);
    await expect(sheet(page)).toBeVisible();
    // The swiped sheet snaps back (polled: the snap-back is animated).
    await expect.poll(() => sheetBottom(page)).toBe(page.viewportSize().height);
    // The footer and the public API still close it.
    await page.evaluate(() => (document.querySelector("#dialog") as any).close());
    await expectClosed(page);
  });

  test("traps focus inside the sheet", async ({ page }) => {
    await setup(page);
    await open(page);
    for (let index = 0; index < 8; index++) {
      await page.keyboard.press("Tab");
      expect(await focusIsInDialog(page)).toBe(true);
    }
    for (let index = 0; index < 4; index++) {
      await page.keyboard.press("Shift+Tab");
      expect(await focusIsInDialog(page)).toBe(true);
    }
  });

  test("scrolls long content inside the sheet and keeps the footer reachable", async ({ page }) => {
    await setup(page, "", LONG_CONTENT);
    await open(page);
    const content = page.locator("#dialog .any-overlay-sheet-content");
    const scrolls = await content.evaluate((element) => element.scrollHeight > element.clientHeight);
    expect(scrolls).toBe(true);
    await content.evaluate((element) => (element.scrollTop = element.scrollHeight));
    await expect(page.locator("#dialog p").last()).toBeInViewport();
    const footerBox = await footer(page).boundingBox();
    expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(page.viewportSize().height + 1);
    await page.locator("#dialog #save").tap();
  });

  test("full screen covers the screen and stays above the on-screen keyboard", async ({ page }) => {
    await setup(page, 'mobile-presentation="fullscreen"', LONG_CONTENT);
    // A fake visual viewport: the keyboard takes the lower 300px.
    await page.evaluate(() => {
      const viewport = new EventTarget() as any;
      viewport.height = innerHeight;
      viewport.offsetTop = 0;
      Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
      (window as any).fakeViewport = viewport;
    });
    await open(page);
    const viewport = page.viewportSize();
    let box = await sheet(page).boundingBox();
    expect(Math.round(box.y)).toBe(0);
    expect(Math.round(box.height)).toBe(viewport.height);
    await expect(page.locator("#dialog .any-overlay-sheet-handle")).toHaveCount(0);
    await expect(page.locator("#dialog .any-overlay-sheet-close")).toBeVisible();

    await page.evaluate(() => {
      const fake = (window as any).fakeViewport;
      fake.height = innerHeight - 300;
      fake.dispatchEvent(new Event("resize"));
    });
    await expect.poll(async () => Math.round((await sheet(page).boundingBox()).height)).toBe(viewport.height - 300);
    const footerBox = await footer(page).boundingBox();
    expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(viewport.height - 300 + 1);

    await page.evaluate(() => {
      const fake = (window as any).fakeViewport;
      fake.height = innerHeight;
      fake.dispatchEvent(new Event("resize"));
    });
    await expect.poll(async () => Math.round((await sheet(page).boundingBox()).height)).toBe(viewport.height);
    await page.locator("#dialog .any-overlay-sheet-close").tap();
    await expectClosed(page);
  });

  test("open, close and toggle work through the public API", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => (document.querySelector("#dialog") as any).open());
    await expect(sheet(page)).toBeVisible();
    await page.evaluate(() => (document.querySelector("#dialog") as any).toggle());
    await expectClosed(page);
    await page.evaluate(() => (document.querySelector("#dialog") as any).toggle());
    await expect(sheet(page)).toBeVisible();
    await page.evaluate(() => (document.querySelector("#dialog") as any).close());
    await expectClosed(page);
  });

  test("fits a 320px phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    await open(page);
    const box = await sheet(page).boundingBox();
    expect(Math.round(box.width)).toBe(320);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const save = await page.locator("#dialog #save").boundingBox();
    expect(save.x + save.width).toBeLessThanOrEqual(320);
  });

  test("Pass Through reaches the sheet and unstyled drops its look", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      (document.querySelector("#dialog") as any).pt = {
        root: ({ state }) => ({ "data-mode": state.deviceMode }),
        sheet: { class: "pt-sheet" },
        sheetFooter: { style: { background: "rgb(1, 2, 3)" } },
      };
    });
    await open(page);
    await expect(page.locator("#dialog")).toHaveAttribute("data-mode", "mobile");
    await expect(sheet(page)).toHaveClass(/pt-sheet/);
    await expect(footer(page)).toHaveCSS("background-color", "rgb(1, 2, 3)");

    await page.evaluate(() => {
      const dialog = document.querySelector("#dialog") as any;
      dialog.visible = false;
      dialog.unstyled = true;
    });
    await expectClosed(page);
    await open(page);
    await expect(page.locator("#dialog any-overlay")).toHaveClass(/any-unstyled/);
    await expect(footer(page)).toHaveCSS("padding-top", "0px");
    await expect(page.locator("#dialog .any-dialog-content")).toHaveCSS("padding-top", "0px");
  });

  test("an own desktop mode keeps the centered window", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    await page.locator("#opener").tap();
    await expect(page.locator("#dialog .any-dialog")).toBeVisible();
    await expect(page.locator("#dialog any-overlay")).toHaveCount(0);
    await expect.poll(() => deviceModeOf(page, "#dialog")).toBe("desktop");
  });
});
