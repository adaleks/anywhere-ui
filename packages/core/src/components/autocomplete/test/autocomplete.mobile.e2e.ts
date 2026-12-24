import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;
const COUNTRIES = [
  "Austria",
  "Belgium",
  "Croatia",
  "Denmark",
  "France",
  "Germany",
  "Greece",
  "Hungary",
  "Italy",
  "Montenegro",
  "Serbia",
  "Slovenia",
  "Spain",
];

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<any-autocomplete id="country" placeholder="Search a country" header="Choose a country" ${attributes}></any-autocomplete>
     <button id="after" type="button">After</button>`
  );
  await expect(page.locator("#country")).toHaveClass(/hydrated/);
  await page.evaluate((countries) => {
    const autocomplete = document.querySelector("#country") as any;
    autocomplete.options = countries.map((country) => ({ label: country, value: country }));
    (window as any).values = [];
    (window as any).queries = [];
    autocomplete.addEventListener("valueChange", (event: CustomEvent) =>
      (window as any).values.push(event.detail)
    );
    autocomplete.addEventListener("aOnQuery", (event: CustomEvent) =>
      (window as any).queries.push(event.detail.query)
    );
  }, COUNTRIES);
};

const field = (page: Page) => page.locator("#country .any-autocomplete-input");
const search = (page: Page) => page.locator("#country .any-autocomplete-search-input");
const sheet = (page: Page) => page.locator("#country .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#country .any-overlay-sheet-root");
const option = (page: Page, label: string) =>
  page.locator(`#country .any-listbox-item[aria-label="${label}"]`);
const values = (page: Page) => page.evaluate(() => (window as any).values);

const open = async (page: Page) => {
  await field(page).tap();
  await expect(sheet(page)).toBeVisible();
  // Let the slide-in animation finish.
  await page.waitForTimeout(400);
};

const expectClosed = async (page: Page) => {
  await expect(sheetRoot(page)).toHaveCount(0);
  await expect(field(page)).toHaveAttribute("aria-expanded", "false");
};

/** The element that has the focus, inside the autocomplete's shadow roots. */
const focusedClass = (page: Page) =>
  page.evaluate(() => {
    let active: Element | null = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return active?.className ?? null;
  });

test.describe("any-autocomplete mobile", () => {
  test("a tap opens a full-screen search with the input on top and touch-sized rows", async ({ page }) => {
    await setup(page);
    await expect.poll(() => deviceModeOf(page, "#country")).toBe("mobile");
    expect((await field(page).boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // The field does not raise the keyboard: it opens the search.
    await expect(field(page)).toHaveAttribute("inputmode", "none");
    await expect(field(page)).toHaveAttribute("aria-haspopup", "dialog");

    await open(page);
    await expect(sheet(page)).toHaveAttribute("role", "dialog");
    await expect(sheet(page)).toHaveClass(/any-overlay-sheet-fullscreen/);
    await expect(page.locator("#country .any-overlay-sheet-title")).toHaveText("Choose a country");
    await expect(page.locator("#country .any-overlay-sheet-close")).toBeVisible();
    const box = (await sheet(page).boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(box.height).toBeGreaterThanOrEqual(viewport.height - 2);

    // The search input takes the focus and sits at the top of the content.
    await expect.poll(() => focusedClass(page)).toContain("any-autocomplete-search-input");
    const input = (await search(page).boundingBox())!;
    const content = (await page.locator("#country .any-overlay-sheet-content").boundingBox())!;
    expect(input.y - content.y).toBeLessThan(24);
    expect(input.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect((await option(page, "Austria").boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("typing filters and emits aOnQuery; a tapped suggestion returns to the field", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.keyboard.type("sl");
    await expect(page.locator("#country .any-listbox-item")).toHaveCount(1);
    expect(await page.evaluate(() => (window as any).queries)).toEqual(["s", "sl"]);
    // The query is edited in the search, not in the field.
    await expect(sheetRoot(page)).toHaveCount(1);

    await option(page, "Slovenia").tap();
    await expectClosed(page);
    expect(await values(page)).toEqual(["Slovenia"]);
    await expect(field(page)).toHaveValue("Slovenia");
    await expect.poll(() => focusedClass(page)).toContain("any-autocomplete-input");

    // Reopening starts from the chosen label, selected, with a checkmark on it.
    await open(page);
    await expect(search(page)).toHaveValue("Slovenia");
    await expect(option(page, "Slovenia")).toHaveClass(/any-highlight/);
    const checkmark = await option(page, "Slovenia").evaluate((item) => getComputedStyle(item, "::after").visibility);
    expect(checkmark).toBe("visible");

    // Tapping the current value again confirms it and closes the search.
    await option(page, "Slovenia").tap();
    await expectClosed(page);
    expect(await values(page)).toEqual(["Slovenia"]);
  });

  test("a hardware keyboard opens, navigates and selects", async ({ page }) => {
    await setup(page);
    await field(page).focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible();
    await expect.poll(() => focusedClass(page)).toContain("any-autocomplete-search-input");
    await page.keyboard.type("an");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expectClosed(page);
    // "an" matches France, Germany and Hungary; the second one is chosen.
    expect(await values(page)).toEqual(["Germany"]);
    await expect(field(page)).toHaveValue("Germany");
  });

  test("keys typed before the open finished are kept", async ({ page }) => {
    await setup(page);
    // A slow frame: the search selects its start text a frame after it opens,
    // and a hardware keyboard can type before that frame.
    await page.evaluate(() => {
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) => window.setTimeout(() => raf(callback), 300) as any;
    });
    await field(page).focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => focusedClass(page)).toContain("any-autocomplete-search-input");
    await page.keyboard.type("a");
    await page.waitForTimeout(600);
    await page.keyboard.type("n");
    await expect(search(page)).toHaveValue("an");
    expect(await page.evaluate(() => (window as any).queries)).toEqual(["a", "an"]);
  });

  test("allowCustom commits the typed text with Enter", async ({ page }) => {
    await setup(page, "allow-custom");
    await open(page);
    await page.keyboard.type("Atlantis");
    await expect(page.locator("#country .any-autocomplete-empty")).toBeVisible();
    await page.keyboard.press("Enter");
    await expectClosed(page);
    expect(await values(page)).toEqual(["Atlantis"]);
    await expect(field(page)).toHaveValue("Atlantis");
  });

  test("the search clear button empties the query and keeps the focus", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.keyboard.type("ser");
    await expect(page.locator("#country .any-listbox-item")).toHaveCount(1);
    const clear = page.locator("#country .any-autocomplete-search-clear");
    expect((await clear.boundingBox())!.width).toBeGreaterThanOrEqual(TOUCH_TARGET);
    await clear.tap();
    await expect(search(page)).toHaveValue("");
    await expect(page.locator("#country .any-listbox-item")).toHaveCount(COUNTRIES.length);
    await expect.poll(() => focusedClass(page)).toContain("any-autocomplete-search-input");
    // The query is cleared, not the value, and the search stays open.
    expect(await values(page)).toEqual([]);
    await expect(sheetRoot(page)).toHaveCount(1);
  });

  test("loading and empty states fill the search", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => ((document.querySelector("#country") as any).loading = true));
    await open(page);
    await expect(page.locator("#country .any-autocomplete-loading")).toBeVisible();
    await page.evaluate(() => ((document.querySelector("#country") as any).loading = false));
    await page.keyboard.type("zzz");
    await expect(page.locator("#country .any-autocomplete-empty")).toBeVisible();
  });

  test("minLength hides suggestions until the query is long enough", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => ((document.querySelector("#country") as any).minLength = 2));
    await open(page);
    await expect(page.locator("#country .any-listbox-item")).toHaveCount(0);
    await page.keyboard.type("s");
    await expect(page.locator("#country .any-listbox-item")).toHaveCount(0);
    await page.keyboard.type("e");
    await expect(option(page, "Serbia")).toBeVisible();
  });

  test("the close button, Escape and back leave the value and restore focus", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => ((document.querySelector("#country") as any).value = "Spain"));
    await expect(field(page)).toHaveValue("Spain");

    await open(page);
    await page.keyboard.type("Ger");
    await page.locator("#country .any-overlay-sheet-close").tap();
    await expectClosed(page);
    await expect(field(page)).toHaveValue("Spain");
    await expect.poll(() => focusedClass(page)).toContain("any-autocomplete-input");

    await open(page);
    await page.keyboard.type("Ita");
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(field(page)).toHaveValue("Spain");
    await expect.poll(() => focusedClass(page)).toContain("any-autocomplete-input");

    await open(page);
    await page.locator("#country .any-overlay-sheet-close").click();
    await expectClosed(page);
    expect(await values(page)).toEqual([]);
  });

  test("the clear button stays a touch target and clears without opening", async ({ page }) => {
    await setup(page, "show-clear");
    await page.evaluate(() => ((document.querySelector("#country") as any).value = "Spain"));
    const clear = page.locator("#country .any-autocomplete-clear:not(.any-autocomplete-search-clear)");
    const box = (await clear.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(TOUCH_TARGET);
    await clear.tap();
    await expect(field(page)).toHaveValue("");
    expect(await values(page)).toEqual([null]);
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);
  });

  test("disabled and readonly block opening from every entry point", async ({ page }) => {
    await setup(page, "disabled");
    await field(page).tap({ force: true });
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    await page.evaluate(() => {
      const autocomplete = document.querySelector("#country") as any;
      autocomplete.disabled = false;
      autocomplete.readonly = true;
    });
    await field(page).tap();
    await field(page).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    // Disabling an open search closes it.
    await page.evaluate(() => ((document.querySelector("#country") as any).readonly = false));
    await open(page);
    await page.evaluate(() => ((document.querySelector("#country") as any).disabled = true));
    await expectClosed(page);
  });

  test("invalid shows the error on the field and the helper text", async ({ page }) => {
    await setup(page, 'invalid helper-text="Pick a country"');
    await expect(field(page)).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#country .any-autocomplete-helper")).toHaveText("Pick a country");
  });

  test("fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    await open(page);
    const box = (await sheet(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const input = (await search(page).boundingBox())!;
    expect(input.x + input.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("Pass Through reaches the search and unstyled drops the touch styling", async ({ page }) => {
    await setup(page, "show-clear");
    await page.evaluate(() => {
      (document.querySelector("#country") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
        sheetHeader: { class: "my-sheet-header" },
        search: { class: "my-search" },
      };
    });
    await expect(page.locator("#country .any-autocomplete")).toHaveAttribute("data-mode", "mobile");
    await open(page);
    await expect(page.locator("#country .any-overlay-sheet-header")).toHaveClass(/my-sheet-header/);
    await expect(search(page)).toHaveClass(/my-search/);
    await page.keyboard.press("Escape");
    await expectClosed(page);

    await page.evaluate(() => {
      const autocomplete = document.querySelector("#country") as any;
      autocomplete.unstyled = true;
      autocomplete.value = "Spain";
    });
    await expect(page.locator("#country")).toHaveClass(/any-unstyled/);
    const clear = await page.locator("#country .any-autocomplete-clear:not(.any-autocomplete-search-clear)").evaluate((el) => el.getBoundingClientRect().width);
    expect(clear).toBeLessThan(TOUCH_TARGET);
    await open(page);
    await expect(page.locator("#country any-overlay")).toHaveClass(/any-unstyled/);
  });

  test("an own desktop mode keeps the anchored panel", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => ((document.querySelector("#country") as any).deviceMode = "desktop"));
    await expect(page.locator("#country")).toHaveAttribute("data-any-device-mode", "desktop");
    await field(page).tap();
    await page.keyboard.type("Ser");
    await expect(option(page, "Serbia")).toBeVisible();
    await expect(sheetRoot(page)).toHaveCount(0);
    await expect(search(page)).toHaveCount(0);
  });
});

test.describe("any-autocomplete mobile multiple", () => {
  const container = (page: Page) => page.locator("#country .any-autocomplete-container");
  const fieldChips = (page: Page) => page.locator("#country .any-autocomplete-field-chips any-chip");
  const searchChips = (page: Page) => page.locator("#country .any-autocomplete-search-chips any-chip");
  const done = (page: Page) => page.locator("#country .any-autocomplete-done");
  const openMultiple = async (page: Page) => {
    await container(page).tap();
    await expect(sheet(page)).toBeVisible();
    await page.waitForTimeout(400);
  };

  test("picking keeps the search open, shows the chips above the list and Done closes it", async ({ page }) => {
    await setup(page, "multiple");
    await expect(field(page)).toHaveAttribute("placeholder", "Search a country");
    await openMultiple(page);
    // a search that starts empty, with Done in the footer
    await expect(search(page)).toHaveValue("");
    await expect(page.locator("#country .any-overlay-sheet-footer")).toBeVisible();
    expect((await done(page).boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);

    await page.keyboard.type("s");
    await option(page, "Serbia").tap();
    // the first chip row pushes the list down: the next tap waits for it
    await expect(searchChips(page)).toHaveCount(1);
    await option(page, "Spain").tap();
    // the search stays open with its query; the chips show above the suggestions
    await expect(sheetRoot(page)).toHaveCount(1);
    await expect(search(page)).toHaveValue("s");
    await expect(searchChips(page)).toHaveCount(2);
    const chipsBox = (await page.locator("#country .any-autocomplete-search-chips").boundingBox())!;
    const firstOption = (await page.locator("#country .any-listbox-item").first().boundingBox())!;
    expect(chipsBox.y + chipsBox.height).toBeLessThanOrEqual(firstOption.y + 1);
    await expect(option(page, "Serbia")).toHaveAttribute("aria-selected", "true");

    // a chosen suggestion tapped again is removed
    await option(page, "Serbia").tap();
    await expect(searchChips(page)).toHaveCount(1);

    await done(page).tap();
    await expectClosed(page);
    expect(await values(page)).toEqual([["Serbia"], ["Serbia", "Spain"], ["Spain"]]);
    await expect(fieldChips(page)).toHaveCount(1);
    await expect(fieldChips(page).first()).toHaveJSProperty("label", "Spain");
    await expect.poll(() => focusedClass(page)).toContain("any-autocomplete-input");
    // the next search starts empty again
    await openMultiple(page);
    await expect(search(page)).toHaveValue("");
  });

  test("a chip in the search is removed with its touch-sized remove button", async ({ page }) => {
    await setup(page, "multiple");
    await page.evaluate(() => ((document.querySelector("#country") as any).value = ["Austria", "Croatia"]));
    // the field's chips are a summary: they change in the search
    await expect(fieldChips(page)).toHaveCount(2);
    await expect(page.locator("#country .any-autocomplete-field-chips .any-chip-remove-icon")).toHaveCount(0);
    await openMultiple(page);
    const remove = searchChips(page).first().locator(".any-chip-remove-icon");
    const hit = await remove.evaluate((icon) => {
      const after = getComputedStyle(icon, "::before");
      return { width: parseFloat(after.width), height: parseFloat(after.height) };
    });
    expect(Math.max(hit.width, hit.height)).toBeGreaterThanOrEqual(TOUCH_TARGET - 1);
    await remove.tap();
    await expect(searchChips(page)).toHaveCount(1);
    await expect(sheetRoot(page)).toHaveCount(1);
    expect(await values(page)).toEqual([["Croatia"]]);
  });

  test("Backspace in the empty search removes the last chip", async ({ page }) => {
    await setup(page, "multiple");
    await page.evaluate(() => ((document.querySelector("#country") as any).value = ["Austria", "Croatia"]));
    await openMultiple(page);
    await page.keyboard.press("Backspace");
    await expect(searchChips(page)).toHaveCount(1);
    await page.keyboard.press("ArrowLeft");
    await expect(searchChips(page).first()).toHaveClass(/any-autocomplete-chip-active/);
    await expect(search(page)).toHaveAttribute("aria-activedescendant", /search-chip-0$/);
    expect(await values(page)).toEqual([["Austria"]]);
  });

  test("the field keeps many chips to two rows with a +N counter and fits 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, "multiple dropdown show-clear");
    await page.evaluate((countries) => {
      (document.querySelector("#country") as any).value = countries;
    }, COUNTRIES);
    const more = page.locator("#country .any-autocomplete-chip-more");
    await expect(more).toBeVisible();
    const shown = await fieldChips(page).evaluateAll(
      (chips) => chips.filter((chip) => (chip as HTMLElement).style.display !== "none")
    );
    await expect(more).toHaveText(`+${COUNTRIES.length - shown.length}`);
    // two rows: every shown chip and the counter sit in the field's first two rows
    const rows = await page.locator("#country .any-autocomplete-field-chips > *").evaluateAll((items) =>
      Array.from(
        new Set(
          items
            .filter((item) => (item as HTMLElement).style.display !== "none")
            .map((item) => Math.round((item as HTMLElement).getBoundingClientRect().top / 8))
        )
      ).length
    );
    expect(rows).toBeLessThanOrEqual(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    // the dropdown and clear buttons stay touch targets inside the field
    const field = (await container(page).boundingBox())!;
    for (const selector of [".any-autocomplete-dropdown", ".any-autocomplete-clear"]) {
      const box = (await page.locator(`#country ${selector}`).first().boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(TOUCH_TARGET);
      expect(box.x + box.width).toBeLessThanOrEqual(field.x + field.width + 1);
    }
  });

  test("the dropdown button opens the search with every option", async ({ page }) => {
    await setup(page, "dropdown min-length=2");
    await page.locator("#country .any-autocomplete-dropdown").tap();
    await expect(sheet(page)).toBeVisible();
    await expect(page.locator("#country .any-listbox-item")).toHaveCount(COUNTRIES.length);
    expect(await page.evaluate(() => (window as any).queries)).toEqual([""]);
    // typing returns to the regular suggestions and minLength
    await page.waitForTimeout(400);
    await page.keyboard.type("s");
    await expect(page.locator("#country .any-listbox-item")).toHaveCount(0);
  });

  test("disabled and readonly block opening and removing chips", async ({ page }) => {
    await setup(page, "multiple dropdown disabled");
    await page.evaluate(() => ((document.querySelector("#country") as any).value = ["Austria"]));
    await container(page).tap({ force: true });
    await page.locator("#country .any-autocomplete-dropdown").tap({ force: true });
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    // making an open search readonly closes it, and nothing is removed
    await page.evaluate(() => ((document.querySelector("#country") as any).disabled = false));
    await openMultiple(page);
    await page.evaluate(() => ((document.querySelector("#country") as any).readonly = true));
    await expectClosed(page);
    await container(page).tap();
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);
    await expect(fieldChips(page)).toHaveCount(1);
    expect(await values(page)).toEqual([]);
  });

  test("Pass Through reaches the chips and the footer; unstyled keeps them plain", async ({ page }) => {
    await setup(page, "multiple");
    await page.evaluate(() => {
      const autocomplete = document.querySelector("#country") as any;
      autocomplete.value = ["Austria"];
      autocomplete.pt = {
        container: { class: "my-container" },
        chip: ({ state }: any) => ({ class: `my-chip-${state.deviceMode}` }),
        searchChips: { class: "my-search-chips" },
        sheetFooter: { class: "my-footer" },
      };
    });
    await expect(container(page)).toHaveClass(/my-container/);
    await expect(fieldChips(page).first()).toHaveClass(/my-chip-mobile/);
    await openMultiple(page);
    await expect(page.locator("#country .any-autocomplete-search-chips")).toHaveClass(/my-search-chips/);
    await expect(page.locator("#country .any-overlay-sheet-footer")).toHaveClass(/my-footer/);
    await done(page).tap();
    await expectClosed(page);

    await page.evaluate(() => ((document.querySelector("#country") as any).unstyled = true));
    await expect(page.locator("#country")).toHaveClass(/any-unstyled/);
    const border = await container(page).evaluate((box) => getComputedStyle(box).borderTopWidth);
    expect(border).toBe("0px");
    await openMultiple(page);
    await expect(done(page)).toHaveClass(/any-unstyled/);
  });
});
