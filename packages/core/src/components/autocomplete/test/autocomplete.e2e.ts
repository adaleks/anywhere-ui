import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const OPTIONS = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
];

async function setup(page: any, props: Record<string, unknown> = {}) {
  await page.setContent("<any-autocomplete></any-autocomplete>");
  await expect(page.locator("any-autocomplete")).toHaveClass(/hydrated/);
  await page.evaluate((values) => {
    const autocomplete = document.querySelector("any-autocomplete") as any;
    Object.assign(autocomplete, values);
  }, { options: OPTIONS, ...props });
  // `multiple` renders the input anew inside the chip box; typing before that render lands
  // would go to the input it replaces (a key pressed in between reaches nothing)
  if (props.multiple) {
    await expect(page.locator("any-autocomplete .any-autocomplete-multiple-input")).toBeAttached();
  }
}

test.describe("any-autocomplete", () => {
  test("filters suggestions and selects an option", async ({ page }) => {
    await setup(page);
    const autocomplete = page.locator("any-autocomplete");
    const input = autocomplete.locator(".any-autocomplete-input");
    const events: any[] = [];
    await page.exposeFunction("recordValue", (value: any) => events.push(value));
    await page.evaluate(() => {
      document
        .querySelector("any-autocomplete")
        .addEventListener("valueChange", (event: any) => {
          (window as any).recordValue(event.detail);
        });
    });

    await input.fill("vu");
    await expect(autocomplete.locator(".any-listbox-item")).toHaveCount(1);
    await autocomplete.locator(".any-listbox-item").click();

    await expect(input).toHaveValue("Vue");
    await expect(autocomplete.locator(".any-autocomplete-panel")).toBeHidden();
    expect(events).toEqual(["vue"]);
  });

  test("selects with the keyboard and closes on Escape", async ({ page }) => {
    await setup(page);
    const autocomplete = page.locator("any-autocomplete");
    const input = autocomplete.locator(".any-autocomplete-input");

    await input.fill("a");
    await input.press("ArrowDown");
    await input.press("ArrowDown");
    await input.press("Enter");

    await expect(input).toHaveValue("Angular");
    await expect(autocomplete.locator(".any-autocomplete-panel")).toBeHidden();

    await input.fill("v");
    await input.press("Escape");
    await expect(autocomplete.locator(".any-autocomplete-panel")).toBeHidden();
  });

  test("commits custom values", async ({ page }) => {
    await setup(page, { allowCustom: true });
    const autocomplete = page.locator("any-autocomplete");
    const input = autocomplete.locator(".any-autocomplete-input");

    await input.fill("Custom value");
    await input.press("Enter");
    await expect(input).toHaveValue("Custom value");
  });

  test("blocks opening when disabled", async ({ page }) => {
    await setup(page, { disabled: true });
    const disabled = page.locator("any-autocomplete");
    await expect(disabled.locator(".any-autocomplete-input")).toBeDisabled();
    await disabled.locator(".any-autocomplete-input").click({ force: true });
    await expect(disabled.locator(".any-autocomplete-panel")).toBeHidden();
  });

  test("emits the typed query", async ({ page }) => {
    await setup(page);
    const autocomplete = page.locator("any-autocomplete");
    const queries: string[] = [];
    await page.exposeFunction("recordQuery", (query: string) => queries.push(query));
    await page.evaluate(() => {
      document
        .querySelector("any-autocomplete")
        .addEventListener("aOnQuery", (event: any) => {
          (window as any).recordQuery(event.detail.query);
        });
    });

    await autocomplete.locator(".any-autocomplete-input").fill("sv");
    await expect.poll(() => queries).toEqual(["sv"]);
  });

  test("a value set from code emits nothing; picking the current option closes the panel", async ({ page }) => {
    await setup(page);
    const autocomplete = page.locator("any-autocomplete");
    const input = autocomplete.locator(".any-autocomplete-input");
    await page.evaluate(() => {
      (window as any).values = [];
      document
        .querySelector("any-autocomplete")!
        .addEventListener("valueChange", (event: any) => (window as any).values.push(event.detail));
      (document.querySelector("any-autocomplete") as any).value = "vue";
    });
    await expect(input).toHaveValue("Vue");
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => (window as any).values)).toEqual([]);

    await input.fill("v");
    const vue = autocomplete.locator('.any-listbox-item[aria-label="Vue"]');
    await expect(vue).toBeVisible();
    await vue.click();
    await expect(input).toHaveValue("Vue");
    await expect(autocomplete.locator(".any-autocomplete-panel")).toBeHidden();
    expect(await page.evaluate(() => (window as any).values)).toEqual([]);
  });
});

test.describe("any-autocomplete multiple and dropdown", () => {
  const chips = (page: any) => page.locator("any-autocomplete .any-autocomplete-field-chips any-chip");
  const input = (page: any) => page.locator("any-autocomplete .any-autocomplete-input");
  const item = (page: any, label: string) =>
    page.locator(`any-autocomplete .any-listbox-item[aria-label="${label}"]`);
  const panel = (page: any) => page.locator("any-autocomplete .any-autocomplete-panel");
  const record = (page: any) =>
    page.evaluate(() => {
      const autocomplete = document.querySelector("any-autocomplete") as any;
      (window as any).values = [];
      (window as any).queries = [];
      (window as any).clears = 0;
      autocomplete.addEventListener("valueChange", (event: any) => (window as any).values.push(event.detail));
      autocomplete.addEventListener("aOnQuery", (event: any) => (window as any).queries.push(event.detail.query));
      autocomplete.addEventListener("aOnClear", () => (window as any).clears++);
    });
  const values = (page: any) => page.evaluate(() => (window as any).values);
  // Holds every animation frame (the component's deferred renders) until
  // releaseFrames(), so input that follows lands before the render; clicks in
  // between need `force`, because Playwright's stability check waits for frames.
  // A frame requested before the hold is still real and would flush every
  // render queued until it runs, so the hold waits for it to pass.
  const holdFrames = (page: any) =>
    page.evaluate(() => {
      const held: FrameRequestCallback[] = [];
      const raf = window.requestAnimationFrame.bind(window);
      (window as any).releaseHeldFrames = () => {
        window.requestAnimationFrame = raf;
        held.splice(0).forEach((callback) => raf(callback));
      };
      window.requestAnimationFrame = (callback) => held.push(callback);
      return new Promise<void>((resolve) => raf(() => setTimeout(resolve)));
    });
  const releaseFrames = (page: any) => page.evaluate(() => (window as any).releaseHeldFrames());
  const focused = (page: any) =>
    page.evaluate(() => {
      let active: Element | null = document.activeElement;
      while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      return active?.className ?? null;
    });

  test("picking adds chips, keeps the list open with the chosen options marked and toggles", async ({ page }) => {
    await setup(page, { multiple: true });
    await record(page);
    await input(page).click();
    await expect(item(page, "React")).toBeVisible();
    await item(page, "React").click();
    await input(page).fill("an");
    await item(page, "Angular").click();

    await expect(chips(page)).toHaveCount(2);
    await expect(chips(page).nth(0)).toHaveJSProperty("label", "React");
    await expect(chips(page).nth(1)).toHaveJSProperty("label", "Angular");
    // the query empties, the input keeps the focus and the list shows the chosen options
    await expect(input(page)).toHaveValue("");
    await expect.poll(() => focused(page)).toContain("any-autocomplete-multiple-input");
    await expect(item(page, "React")).toHaveAttribute("aria-selected", "true");
    await expect(item(page, "Vue")).toHaveAttribute("aria-selected", "false");

    // choosing a chosen option again removes it
    await item(page, "React").click();
    await expect(chips(page)).toHaveCount(1);
    expect(await values(page)).toEqual([["react"], ["react", "angular"], ["angular"]]);
    // the placeholder only shows while nothing is chosen
    await expect(input(page)).not.toHaveAttribute("placeholder", /./);
  });

  test("a pick right after typing chooses the clicked option from the list of the last query and empties the query", async ({ page }) => {
    await setup(page, { multiple: true });
    await record(page);
    await input(page).click();
    await expect(item(page, "Angular")).toBeVisible();
    // the render of the typed query waits for a frame: hold the frames
    await holdFrames(page);
    await input(page).fill("an");
    // the list still shows every option: Angular is its second item but the
    // only suggestion for "an"
    await expect(page.locator("any-autocomplete .any-listbox-item")).toHaveCount(4);
    await item(page, "Angular").click({ force: true });
    await releaseFrames(page);
    await expect.poll(() => values(page)).toEqual([["angular"]]);
    await expect(input(page)).toHaveValue("");
  });

  test("keyboard: Enter adds, Backspace removes the last chip, arrows move through the chips", async ({ page }) => {
    await setup(page, { multiple: true, placeholder: "Frameworks" });
    await record(page);
    await input(page).click();
    for (const query of ["vu", "rea", "sve"]) {
      await input(page).fill(query);
      await expect(page.locator("any-autocomplete .any-listbox-item")).toHaveCount(1);
      await input(page).press("ArrowDown");
      await input(page).press("Enter");
    }
    await expect(chips(page)).toHaveCount(3);

    // Backspace in the empty query removes the last chip
    await input(page).press("Backspace");
    await expect(chips(page)).toHaveCount(2);

    // Arrow Left from the start of the query activates the last chip, then the previous one
    await input(page).press("ArrowLeft");
    const activeId = () => input(page).getAttribute("aria-activedescendant");
    await expect(chips(page).nth(1)).toHaveClass(/any-autocomplete-chip-active/);
    expect(await activeId()).toBe(await chips(page).nth(1).getAttribute("id"));
    await input(page).press("ArrowLeft");
    await expect(chips(page).nth(0)).toHaveClass(/any-autocomplete-chip-active/);
    // Delete removes the active chip; the next one becomes active
    await input(page).press("Delete");
    await expect(chips(page)).toHaveCount(1);
    await expect(chips(page).nth(0)).toHaveJSProperty("label", "React");
    await expect(chips(page).nth(0)).toHaveClass(/any-autocomplete-chip-active/);
    // Arrow Right past the last chip returns to the input
    await input(page).press("ArrowRight");
    await expect(chips(page).nth(0)).not.toHaveClass(/any-autocomplete-chip-active/);
    expect(await activeId()).toBeNull();
    // typing leaves the chips
    await input(page).press("ArrowLeft");
    await input(page).press("a");
    await expect(chips(page).nth(0)).not.toHaveClass(/any-autocomplete-chip-active/);
    await expect(input(page)).toHaveValue("a");

    expect(await values(page)).toEqual([
      ["vue"],
      ["vue", "react"],
      ["vue", "react", "svelte"],
      ["vue", "react"],
      ["react"],
    ]);
    await expect(page.locator("any-autocomplete .any-autocomplete-field-chips")).toHaveAttribute(
      "aria-label",
      "Frameworks: selected"
    );
  });

  test("the chip remove button removes its value and the input keeps the focus", async ({ page }) => {
    await setup(page, { multiple: true, value: ["react", "vue"] });
    await record(page);
    await input(page).click();
    await chips(page).nth(0).locator(".any-chip-remove-icon").click();
    await expect(chips(page)).toHaveCount(1);
    await expect(chips(page).nth(0)).toHaveJSProperty("label", "Vue");
    expect(await values(page)).toEqual([["vue"]]);
    await expect.poll(() => focused(page)).toContain("any-autocomplete-multiple-input");
  });

  test("allowCustom adds the typed text with Enter, names options by their label and skips duplicates", async ({ page }) => {
    await setup(page, { multiple: true, allowCustom: true });
    await record(page);
    await input(page).click();
    for (const text of ["Solid", "vue", "Solid"]) {
      await input(page).fill(text);
      await input(page).press("Enter");
    }
    await expect(chips(page)).toHaveCount(2);
    expect(await values(page)).toEqual([["Solid"], ["Solid", "vue"]]);
    await expect(chips(page).nth(1)).toHaveJSProperty("label", "Vue");

    // leaving the field does not add a half-typed value
    await input(page).fill("Qwik");
    await input(page).blur();
    await page.waitForTimeout(250);
    await expect(chips(page)).toHaveCount(2);
  });

  test("a chip keeps its label when async suggestions replace the options", async ({ page }) => {
    await setup(page, { multiple: true });
    await input(page).click();
    await item(page, "Svelte").click();
    await page.evaluate(() => {
      (document.querySelector("any-autocomplete") as any).options = [{ label: "Qwik", value: "qwik" }];
    });
    await expect(page.locator('any-autocomplete .any-listbox-item[aria-label="Qwik"]')).toHaveCount(1);
    await expect(chips(page).nth(0)).toHaveJSProperty("label", "Svelte");
  });

  test("the form gets the chosen values", async ({ page }) => {
    await page.setContent('<form><any-autocomplete name="stack" multiple></any-autocomplete></form>');
    await expect(page.locator("any-autocomplete")).toHaveClass(/hydrated/);
    await page.evaluate((options) => {
      Object.assign(document.querySelector("any-autocomplete") as any, { options, value: ["vue", "svelte"] });
    }, OPTIONS);
    await expect(chips(page)).toHaveCount(2);
    const entry = await page.evaluate(() => new FormData(document.querySelector("form")!).get("stack"));
    expect(entry).toBe("vue,svelte");
  });

  test("the dropdown button lists every option (blank) and closes the open list", async ({ page }) => {
    await setup(page, { dropdown: true, minLength: 2 });
    await record(page);
    const button = page.locator("any-autocomplete .any-autocomplete-dropdown");
    await expect(button).toHaveAttribute("aria-label", "Show suggestions");
    await expect(button).toHaveAttribute("tabindex", "-1");

    await input(page).fill("r");
    await expect(panel(page)).toBeHidden();
    await button.click();
    // blank: every option, whatever was typed, although the query is below minLength
    await expect(page.locator("any-autocomplete .any-listbox-item")).toHaveCount(4);
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect.poll(() => focused(page)).toContain("any-autocomplete-input");
    expect(await page.evaluate(() => (window as any).queries)).toEqual([""]);

    await button.click();
    await expect(panel(page)).toBeHidden();
    await expect(button).toHaveAttribute("aria-expanded", "false");

    // typing returns to the regular suggestions
    await button.click();
    await expect(page.locator("any-autocomplete .any-listbox-item")).toHaveCount(4);
    await input(page).fill("an");
    await expect(page.locator("any-autocomplete .any-listbox-item")).toHaveCount(1);
    await item(page, "Angular").click();
    await expect(input(page)).toHaveValue("Angular");
  });

  test("the dropdown button in current mode lists the suggestions for the typed text", async ({ page }) => {
    await setup(page, { dropdown: true, dropdownMode: "current", minLength: 3 });
    await record(page);
    await input(page).fill("e");
    await expect(panel(page)).toBeHidden();
    await page.locator("any-autocomplete .any-autocomplete-dropdown").click();
    await expect(page.locator("any-autocomplete .any-listbox-item")).toHaveCount(3);
    await expect(item(page, "Angular")).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).queries)).toEqual(["e"]);
  });

  test("clear empties the chips; disabled and readonly block every way to change them", async ({ page }) => {
    await setup(page, { multiple: true, dropdown: true, showClear: true, value: ["react", "vue"] });
    await record(page);
    const clear = page.locator("any-autocomplete .any-autocomplete-clear");
    await clear.click();
    await expect(chips(page)).toHaveCount(0);
    expect(await values(page)).toEqual([[]]);
    expect(await page.evaluate(() => (window as any).clears)).toBe(1);

    for (const lock of ["disabled", "readonly"]) {
      await page.evaluate((lock) => {
        const autocomplete = document.querySelector("any-autocomplete") as any;
        autocomplete.disabled = false;
        autocomplete.readonly = false;
        autocomplete.value = ["react", "vue"];
        autocomplete[lock] = true;
      }, lock);
      await expect(chips(page)).toHaveCount(2);
      // no remove buttons, no clear button, a disabled dropdown button
      await expect(page.locator("any-autocomplete .any-chip-remove-icon")).toHaveCount(0);
      await expect(clear).toHaveCount(0);
      await expect(page.locator("any-autocomplete .any-autocomplete-dropdown")).toBeDisabled();
      await page.locator("any-autocomplete .any-autocomplete-container").click({ force: true });
      if (lock === "readonly") {
        await input(page).focus();
        for (const key of ["Backspace", "ArrowLeft", "Delete", "ArrowDown", "Enter"]) {
          await input(page).press(key);
        }
      }
      await page.waitForTimeout(200);
      await expect(chips(page)).toHaveCount(2);
      await expect(panel(page)).toBeHidden();
    }
    expect(await values(page)).toEqual([[]]);
  });

  test("a single value with showClear hides the clear button while disabled", async ({ page }) => {
    await setup(page, { showClear: true, value: "vue" });
    await expect(page.locator("any-autocomplete .any-autocomplete-clear")).toHaveCount(1);
    await page.evaluate(() => ((document.querySelector("any-autocomplete") as any).disabled = true));
    await expect(page.locator("any-autocomplete .any-autocomplete-clear")).toHaveCount(0);
    await expect(input(page)).toHaveValue("Vue");
  });

  test("switching multiple on and off keeps the field consistent", async ({ page }) => {
    await setup(page, { value: "vue" });
    await expect(input(page)).toHaveValue("Vue");
    await page.evaluate(() => ((document.querySelector("any-autocomplete") as any).multiple = true));
    await expect(chips(page)).toHaveCount(1);
    await expect(input(page)).toHaveValue("");
    await page.evaluate(() => {
      const autocomplete = document.querySelector("any-autocomplete") as any;
      autocomplete.multiple = false;
      autocomplete.value = "react";
    });
    await expect(chips(page)).toHaveCount(0);
    await expect(input(page)).toHaveValue("React");
  });

  test("fits a narrow field without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 600 });
    await setup(page, { multiple: true, dropdown: true, showClear: true, value: ["react", "vue", "angular", "svelte"] });
    await expect(chips(page)).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const field = (await page.locator("any-autocomplete .any-autocomplete-container").boundingBox())!;
    const last = (await chips(page).nth(3).boundingBox())!;
    expect(last.x + last.width).toBeLessThanOrEqual(field.x + field.width);
  });
});
