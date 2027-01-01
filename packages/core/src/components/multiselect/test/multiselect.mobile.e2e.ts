import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, focusTrail, hasHorizontalScroll, setMobileContent, trackFocus } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;
const LANGUAGES = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Go",
  "Rust",
  "Kotlin",
  "Swift",
  "Java",
  "Ruby",
  "PHP",
  "Dart",
  "Scala",
];

const setup = async (page: Page, attributes = "", before = "") => {
  await setMobileContent(
    page,
    `${before}<any-multiselect id="langs" placeholder="Select languages" header="Choose languages" ${attributes}></any-multiselect>
     <button id="after" type="button">After</button>`
  );
  await expect(page.locator("#langs")).toHaveClass(/hydrated/);
  await page.evaluate((languages) => {
    const multiselect = document.querySelector("#langs") as any;
    multiselect.options = languages.map((language) => ({ label: language, value: language }));
    (window as any).values = [];
    multiselect.addEventListener("valueChange", (event: CustomEvent) =>
      (window as any).values.push(event.detail.value)
    );
  }, LANGUAGES);
};

const field = (page: Page) => page.locator("#langs .any-multiselect");
const sheet = (page: Page) => page.locator("#langs .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#langs .any-overlay-sheet-root");
const option = (page: Page, label: string) =>
  page.locator(`#langs .any-listbox-item[aria-label="${label}"]`);
const done = (page: Page) => page.locator("#langs .any-multiselect-done button");
const values = (page: Page) => page.evaluate(() => (window as any).values);
const isVisible = (page: Page) =>
  page.evaluate(() => (document.querySelector("#langs") as any).visible);

const open = async (page: Page) => {
  await field(page).tap();
  await expect(sheet(page)).toBeVisible();
  // Let the slide-in animation finish.
  await page.waitForTimeout(400);
};

/** Two frames after the sheet closed: the focus moves that finish the close are recorded. */
const settled = (page: Page) =>
  page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

const expectClosed = async (page: Page) => {
  await expect(sheetRoot(page)).toHaveCount(0);
  await expect.poll(() => isVisible(page)).toBe(false);
};

test.describe("any-multiselect mobile", () => {
  test("opens a titled bottom sheet with touch-sized rows and a Done footer", async ({ page }) => {
    await setup(page, "filter");
    await expect.poll(() => deviceModeOf(page, "#langs")).toBe("mobile");
    expect((await field(page).boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);

    await open(page);
    await expect(sheet(page)).toHaveAttribute("role", "dialog");
    await expect(page.locator("#langs .any-overlay-sheet-title")).toHaveText("Choose languages");
    await expect(page.locator("#langs .any-overlay-sheet-close")).toBeVisible();
    expect((await option(page, "Go").boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // The sheet replaces the anchored panel and its panelScrollHeight limit.
    expect((await sheet(page).boundingBox())!.height).toBeGreaterThan(200);

    const footer = page.locator("#langs .any-overlay-sheet-footer");
    await expect(footer).toBeVisible();
    await expect(done(page)).toHaveText("Done");
    const doneBox = (await done(page).boundingBox())!;
    expect(doneBox.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // The Done button spans the footer.
    expect(doneBox.width).toBeGreaterThan((await footer.boundingBox())!.width * 0.8);
    // On a phone the filter is not focused on open: the keyboard would cover the list.
    const filterFocused = await page.evaluate(() => {
      const listbox = document.querySelector("#langs")!.shadowRoot!.querySelector("any-listbox")!;
      return listbox.shadowRoot!.activeElement?.tagName ?? null;
    });
    expect(filterFocused).not.toBe("ANY-INPUT-TEXT");
  });

  test("taps toggle options without closing; Done closes and the chips wrap", async ({ page }) => {
    await setup(page);
    await open(page);
    // A row is the touch target of its checkbox: its checkbox keeps no ring.
    const ring = await option(page, "Go").evaluate((row) => {
      const box = row.querySelector("any-checkbox")!.shadowRoot!.querySelector(".any-checkbox-box")!;
      return box.getBoundingClientRect().height;
    });
    expect(ring).toBeLessThan(TOUCH_TARGET);

    for (const language of ["JavaScript", "TypeScript", "Python", "Kotlin", "Swift"]) {
      await option(page, language).tap();
    }
    await expect.poll(() => isVisible(page)).toBe(true);
    expect((await values(page)).at(-1)).toEqual(["JavaScript", "TypeScript", "Python", "Kotlin", "Swift"]);

    await done(page).tap();
    await expectClosed(page);
    const chips = page.locator("#langs any-chip");
    await expect(chips).toHaveCount(5);
    // Mobile chips do not offer a remove icon (no touch target); the sheet changes the values.
    await expect(page.locator("#langs any-chip .any-chip-remove-icon")).toHaveCount(0);
    const tops = await chips.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBeGreaterThan(1);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("closing the sheet returns the focus to the combobox without the keyboard (#460)", async ({ page }) => {
    await setup(page);
    const close = {
      Done: () => done(page).tap(),
      backdrop: () => page.locator("#langs .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } }),
      "close button": () => page.locator("#langs .any-overlay-sheet-close").tap(),
    };
    for (const [name, action] of Object.entries(close)) {
      await open(page);
      await option(page, "Go").tap();
      await trackFocus(page);
      await action();
      await expectClosed(page);
      await settled(page);
      const trail = await focusTrail(page);
      expect(trail.filter((step) => step.raisesKeyboard), name).toEqual([]);
      expect(trail.filter((step) => !step.inSheet).map((step) => step.element), name).toEqual(["ANY-MULTISELECT>INPUT"]);
    }
  });

  test("select all and the filter stay at the top of the sheet", async ({ page }) => {
    await setup(page, "filter");
    await open(page);
    await page.locator("#langs .any-overlay-sheet-content").evaluate((content) => (content.scrollTop = content.scrollHeight));
    const header = await page.locator("#langs .any-listbox-header").boundingBox();
    const content = await page.locator("#langs .any-overlay-sheet-content").boundingBox();
    expect(Math.abs(header!.y - content!.y)).toBeLessThanOrEqual(2);

    await page.locator("#langs .any-listbox-header any-checkbox .any-checkbox-box").tap();
    await expect.poll(async () => ((await values(page)).at(-1) ?? []).length).toBe(LANGUAGES.length);

    await page.locator("#langs .any-listbox-header input.any-listbox-filter").tap();
    await page.keyboard.type("Ja");
    await expect(page.locator("#langs .any-listbox-item")).toHaveCount(2);
  });

  test("backdrop, Escape and the close button close it without changing the value", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.locator("#langs .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expectClosed(page);

    await open(page);
    await page.keyboard.press("Escape");
    await expectClosed(page);

    await open(page);
    await page.locator("#langs .any-overlay-sheet-close").tap();
    await expectClosed(page);
    expect(await values(page)).toEqual([]);
  });

  test("the sheet is a labelled dialog and options announce their selection", async ({ page }) => {
    await setup(page);
    await open(page);
    await expect(sheet(page)).toHaveAttribute("aria-modal", "true");
    await option(page, "Go").tap();
    await expect(option(page, "Go")).toHaveAttribute("aria-selected", "true");
    await expect(option(page, "Rust")).toHaveAttribute("aria-selected", "false");
  });

  test("the sheet list is an ARIA listbox and works with a hardware keyboard (#306)", async ({ page }) => {
    await setup(page);
    await open(page);
    const list = page.locator("#langs .any-listbox-list-wrapper");
    await expect(list).toHaveAttribute("role", "listbox");
    await expect(list).toHaveAttribute("aria-multiselectable", "true");
    await expect(option(page, "Go")).toHaveAttribute("role", "option");
    // The row checkbox is decoration: the option carries the state.
    await expect(option(page, "Go").locator("any-checkbox")).toHaveAttribute("aria-hidden", "true");

    await list.focus();
    await page.keyboard.press("End");
    await page.keyboard.press(" ");
    await expect.poll(() => values(page)).toEqual([["Scala"]]);
    await expect(option(page, "Scala")).toHaveAttribute("aria-selected", "true");
    await expect(option(page, "Scala")).toBeInViewport();
    // Selecting does not close the sheet; Escape does.
    expect(await isVisible(page)).toBe(true);
    await page.keyboard.press("Escape");
    await expectClosed(page);
  });

  test("disabled and readonly block opening from every entry point", async ({ page }) => {
    await setup(page, "disabled");
    await field(page).tap({ force: true });
    await page.evaluate(() => (document.querySelector("#langs") as any).open());
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    await page.evaluate(() => {
      const multiselect = document.querySelector("#langs") as any;
      multiselect.disabled = false;
      multiselect.readonly = true;
    });
    await field(page).tap();
    await page.evaluate(() => (document.querySelector("#langs") as any).open());
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    // Disabling an open multiselect closes its sheet.
    await page.evaluate(() => ((document.querySelector("#langs") as any).readonly = false));
    await open(page);
    await page.evaluate(() => ((document.querySelector("#langs") as any).disabled = true));
    await expectClosed(page);
  });

  test("the invalid state is announced", async ({ page }) => {
    await setup(page, 'invalid helper-text="Pick at least one language."');
    const input = page.locator("#langs input[type='text']").first();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = await input.getAttribute("aria-describedby");
    await expect(page.locator(`#langs #${describedBy}`)).toHaveText("Pick at least one language.");
  });

  test("fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, "filter");
    await page.evaluate(() => ((document.querySelector("#langs") as any).value = ["JavaScript", "TypeScript", "Kotlin", "Python"]));
    expect(await hasHorizontalScroll(page)).toBe(false);
    await open(page);
    const box = await sheet(page).boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("Pass Through reaches the sheet footer and unstyled drops the touch styling", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      (document.querySelector("#langs") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
        sheetFooter: { class: "my-sheet-footer" },
      };
    });
    await expect(field(page)).toHaveAttribute("data-mode", "mobile");
    await open(page);
    await expect(page.locator("#langs .any-overlay-sheet-footer")).toHaveClass(/my-sheet-footer/);
    await page.keyboard.press("Escape");
    await expectClosed(page);

    await page.evaluate(() => ((document.querySelector("#langs") as any).unstyled = true));
    await expect(page.locator("#langs")).toHaveClass(/any-unstyled/);
    await open(page);
    await expect(page.locator("#langs any-overlay")).toHaveClass(/any-unstyled/);
    const trigger = await page.locator("#langs .any-multiselect-trigger").evaluate((el) => el.getBoundingClientRect().width);
    expect(trigger).toBeLessThan(TOUCH_TARGET);
  });

  test("an own or inherited desktop mode keeps the anchored panel", async ({ page }) => {
    await setup(page, "", '<div device-mode="desktop" id="wrap"></div>');
    await page.evaluate(() => {
      const wrap = document.querySelector("#wrap")!;
      wrap.appendChild(document.querySelector("#langs")!);
    });
    await expect(page.locator("#langs")).toHaveAttribute("data-any-device-mode", "desktop");
    await field(page).tap();
    await expect(option(page, "Go")).toBeVisible();
    await expect(sheetRoot(page)).toHaveCount(0);
    await expect(page.locator("#langs .any-multiselect-done")).toHaveCount(0);
  });

  test("with many options the sheet content scrolls the list, not a 200px box", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await setup(page, "filter");
    await page.evaluate(() => {
      (document.querySelector("#langs") as any).options = Array.from({ length: 200 }, (_, i) => ({
        label: `Language ${i + 1}`,
        value: i + 1,
      }));
    });
    await open(page);
    const layout = await page.evaluate(() => {
      const multiselect = document.querySelector("#langs")!.shadowRoot!;
      const overlay = multiselect.querySelector("any-overlay")!.shadowRoot!;
      const content = overlay.querySelector(".any-overlay-sheet-content") as HTMLElement;
      const footer = overlay.querySelector(".any-overlay-sheet-footer")!.getBoundingClientRect();
      const wrapper = multiselect
        .querySelector("any-listbox")!
        .shadowRoot!.querySelector(".any-listbox-list-wrapper") as HTMLElement;
      return {
        contentScrolls: content.scrollHeight > content.clientHeight,
        nestedScroll: wrapper.scrollHeight > wrapper.clientHeight + 1,
        footerBottom: footer.bottom,
      };
    });
    expect(layout.contentScrolls).toBe(true);
    expect(layout.nestedScroll).toBe(false);
    expect(layout.footerBottom).toBeLessThanOrEqual(568);
  });

  test("a virtual list fills the full-height sheet", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await setup(page, "filter virtual-scroll");
    await page.evaluate(() => {
      (document.querySelector("#langs") as any).options = Array.from({ length: 500 }, (_, i) => ({
        label: `Language ${i + 1}`,
        value: i + 1,
      }));
      (document.querySelector("#langs") as any).value = [2, 3];
    });
    await open(page);
    const layout = await page.evaluate(() => {
      const multiselect = document.querySelector("#langs")!.shadowRoot!;
      const overlay = multiselect.querySelector("any-overlay")!.shadowRoot!;
      const sheet = overlay.querySelector(".any-overlay-sheet")!.getBoundingClientRect();
      const content = overlay.querySelector(".any-overlay-sheet-content") as HTMLElement;
      const scroller = multiselect
        .querySelector("any-listbox")!
        .shadowRoot!.querySelector(".clusterize-scroll") as HTMLElement;
      return {
        sheetHeight: sheet.height,
        scrollerHeight: scroller.clientHeight,
        contentOverflow: content.scrollHeight - content.clientHeight,
      };
    });
    // The sheet uses the screen (max-height: 100% - 3rem) and the list takes
    // most of it, scrolling itself; the sheet content does not scroll as well.
    expect(layout.sheetHeight).toBeGreaterThan(640 * 0.8);
    expect(layout.scrollerHeight).toBeGreaterThan(250);
    expect(layout.contentOverflow).toBeLessThanOrEqual(1);
    const rows = page.locator("#langs .any-listbox-item");
    expect((await rows.first().boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // Virtual rows show the selection in their checkboxes too.
    const checked = (label: string) =>
      rows
        .filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) })
        .locator("any-checkbox")
        .evaluate((checkbox: any) => checkbox.checked);
    await expect.poll(() => checked("Language 2")).toBe(true);
    expect(await checked("Language 1")).toBe(false);
    const scroller = page.locator("#langs .clusterize-scroll");
    for (let step = 0; step < 60; step++) {
      await scroller.evaluate((element) => (element.scrollTop += 800));
      await page.waitForTimeout(20);
    }
    await expect(rows.filter({ hasText: /^\s*Language 500\s*$/ })).toBeVisible();
  });

  test("many selected values collapse to two rows of chips and a +N counter", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    await page.evaluate((languages) => ((document.querySelector("#langs") as any).value = languages), LANGUAGES);
    const more = page.locator("#langs .any-multiselect-chip-more");
    await expect(more).toBeVisible();
    const fit = () =>
      page.evaluate(() => {
        const root = document.querySelector("#langs")!.shadowRoot!;
        const shown = Array.from(root.querySelectorAll(".any-multiselect-chip")).filter(
          (chip) => (chip as HTMLElement).style.display !== "none"
        ) as HTMLElement[];
        const counter = root.querySelector(".any-multiselect-chip-more") as HTMLElement;
        const visible = counter.style.display !== "none" ? [...shown, counter] : shown;
        return {
          shown: shown.length,
          counter: counter.style.display !== "none" ? counter.textContent : null,
          rows: new Set(visible.map((element) => element.offsetTop)).size,
          field: root.querySelector(".any-multiselect")!.getBoundingClientRect().height,
        };
      });
    const narrow = await fit();
    expect(narrow.rows).toBe(2);
    expect(narrow.counter).toBe(`+${LANGUAGES.length - narrow.shown}`);
    expect(narrow.field).toBeLessThan(TOUCH_TARGET * 2.5);
    expect(await hasHorizontalScroll(page)).toBe(false);

    // A wider field shows more chips: the fit is measured, not a fixed count.
    await page.setViewportSize({ width: 412, height: 640 });
    await page.evaluate(() => ((document.querySelector("#langs") as any).anyStyle = { width: "24rem" }));
    await expect.poll(async () => (await fit()).shown).toBeGreaterThan(narrow.shown);
    expect((await fit()).rows).toBe(2);

    // Few values fit: no counter.
    await page.evaluate(() => ((document.querySelector("#langs") as any).value = ["Go", "Rust"]));
    await expect(more).toBeHidden();
    await expect(page.locator("#langs any-chip")).toHaveCount(2);
  });
});
