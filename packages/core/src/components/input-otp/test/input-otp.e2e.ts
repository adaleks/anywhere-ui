import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const setup = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  for (const host of await page.locator("any-input-otp").all()) await expect(host).toHaveClass(/hydrated/);
};

/** Records the events of `#field` on the window. */
const recordEvents = (page: Page) =>
  page.evaluate(() => {
    const field = document.querySelector("#field")!;
    Object.assign(window, { changes: [], completes: [], focuses: 0, blurs: 0 });
    field.addEventListener("valueChange", (event: CustomEvent) => (window as any).changes.push(event.detail));
    field.addEventListener("aOnComplete", (event: CustomEvent) => (window as any).completes.push(event.detail.value));
    field.addEventListener("aOnFocus", () => (window as any).focuses++);
    field.addEventListener("aOnBlur", () => (window as any).blurs++);
  });

const events = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    return { changes: w.changes as unknown[], completes: w.completes as unknown[], focuses: w.focuses as number, blurs: w.blurs as number };
  });

const cell = (page: Page, index: number) => page.locator("#field input").nth(index);

const cellValues = (page: Page) => page.locator("#field input").evaluateAll((cells: HTMLInputElement[]) => cells.map((c) => c.value));

/** The index of the focused cell, or -1. */
const focusedCell = (page: Page) =>
  page.locator("#field").evaluate((host) => [...host.shadowRoot!.querySelectorAll("input")].indexOf(host.shadowRoot!.activeElement as HTMLInputElement));

const value = (page: Page) => page.locator("#field").evaluate((host: any) => host.value);

test.describe("any-input-otp", () => {
  test("typing moves cell by cell, a later empty cell passes the focus back, and the code completes", async ({ page }) => {
    await setup(
      page,
      `<button id="before">Before</button>
       <any-input-otp id="field" length="4" integer-only></any-input-otp>
       <button id="after">After</button>`,
    );
    await recordEvents(page);
    await expect(cell(page, 0)).toHaveAttribute("autocomplete", "one-time-code");
    await expect(cell(page, 0)).toHaveAttribute("inputmode", "numeric");

    // clicking the last cell of an empty code focuses the first
    await cell(page, 3).click();
    await expect.poll(() => focusedCell(page)).toBe(0);
    await page.keyboard.type("1a2");
    await expect.poll(() => cellValues(page)).toEqual(["1", "2", "", ""]);
    await expect.poll(() => focusedCell(page)).toBe(2);
    await page.keyboard.type("34");
    await expect.poll(() => cellValues(page)).toEqual(["1", "2", "3", "4"]);
    expect(await value(page)).toBe("1234");

    // typing in a filled cell replaces its character and moves on
    await cell(page, 1).click();
    await expect.poll(() => focusedCell(page)).toBe(1);
    await page.keyboard.type("9");
    await expect.poll(() => cellValues(page)).toEqual(["1", "9", "3", "4"]);
    await expect.poll(() => focusedCell(page)).toBe(2);

    // the focus moving between the cells is not a focus or blur of the component
    await page.locator("#after").focus();
    const recorded = await events(page);
    expect(recorded.changes).toEqual(["1", "12", "123", "1234", "1934"]);
    expect(recorded.completes).toEqual(["1234"]);
    expect(recorded.focuses).toBe(1);
    expect(recorded.blurs).toBe(1);
  });

  test("Backspace and Delete remove characters, the arrow keys, Home and End move", async ({ page }) => {
    await setup(page, `<any-input-otp id="field" length="5" value="12345"></any-input-otp>`);
    await cell(page, 4).click();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => focusedCell(page)).toBe(2);
    await page.keyboard.press("Home");
    await expect.poll(() => focusedCell(page)).toBe(0);
    await page.keyboard.press("End");
    await expect.poll(() => focusedCell(page)).toBe(4);

    // Backspace removes the cell's character and steps back
    await page.keyboard.press("Backspace");
    await expect.poll(() => cellValues(page)).toEqual(["1", "2", "3", "4", ""]);
    await expect.poll(() => focusedCell(page)).toBe(3);
    // in a filled middle cell, the characters after it move back
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Backspace");
    await expect.poll(() => cellValues(page)).toEqual(["1", "3", "4", "", ""]);
    await expect.poll(() => focusedCell(page)).toBe(0);
    await page.keyboard.press("Delete");
    await expect.poll(() => cellValues(page)).toEqual(["3", "4", "", "", ""]);
    // the arrows stop at the first empty cell
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => focusedCell(page)).toBe(2);
    // Backspace in the empty cell after the code removes the last character
    await page.keyboard.press("Backspace");
    await expect.poll(() => cellValues(page)).toEqual(["3", "", "", "", ""]);
    expect(await value(page)).toBe("3");
  });

  test("a pasted code fills every cell from any cell, spaces and dashes left out", async ({ page }) => {
    await setup(page, `<any-input-otp id="field" length="6" integer-only></any-input-otp>`);
    await recordEvents(page);
    await cell(page, 0).click();
    // a paste is a single insertion of the whole text
    await page.keyboard.insertText("123-456");
    await expect.poll(() => cellValues(page)).toEqual(["1", "2", "3", "4", "5", "6"]);
    expect(await events(page)).toMatchObject({ changes: ["123456"], completes: ["123456"] });

    // a paste into the middle replaces from that cell on and is cut to the length
    await cell(page, 2).click();
    await page.keyboard.insertText("9 8 7 6 5");
    await expect.poll(() => cellValues(page)).toEqual(["1", "2", "9", "8", "7", "6"]);
    // a paste of nothing that fits leaves the code
    await cell(page, 0).click();
    await page.keyboard.insertText("abc");
    await expect.poll(() => cellValues(page)).toEqual(["1", "2", "9", "8", "7", "6"]);
    expect(await value(page)).toBe("129876");
  });

  test("mask shows password cells; a short code is :invalid and Enter submits the form", async ({ page }) => {
    await setup(
      page,
      `<form id="form"><any-input-otp id="field" name="code" length="4" mask required></any-input-otp></form>`,
    );
    await page.evaluate(() => {
      (window as any).submitted = [];
      document.getElementById("form")!.addEventListener("submit", (event) => {
        event.preventDefault();
        (window as any).submitted.push(new FormData(event.target as HTMLFormElement).get("code"));
      });
    });
    await expect(cell(page, 0)).toHaveAttribute("type", "password");
    const invalid = () => page.locator("#field").evaluate((host) => host.matches(":invalid"));
    // required: empty is invalid, and Enter does not submit it
    expect(await invalid()).toBe(true);
    await cell(page, 0).click();
    await page.keyboard.type("12");
    await expect.poll(invalid).toBe(true);
    await page.keyboard.press("Enter");
    await page.keyboard.type("34");
    await expect.poll(invalid).toBe(false);
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => (window as any).submitted)).toEqual(["1234"]);
  });

  test("disabled blocks typing, focus and setFocus(); readonly keeps the code", async ({ page }) => {
    await setup(
      page,
      `<any-input-otp id="field" value="1234" disabled></any-input-otp>
       <any-input-otp id="readonly" value="1234" readonly></any-input-otp>`,
    );
    await recordEvents(page);
    await cell(page, 0).click({ force: true });
    await page.locator("#field").evaluate((host: any) => host.setFocus());
    expect(await focusedCell(page)).toBe(-1);
    await page.keyboard.type("9");
    expect(await value(page)).toBe("1234");

    const readonly = page.locator("#readonly input");
    await readonly.nth(1).click();
    await page.keyboard.type("9");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Delete");
    await expect(readonly).toHaveCount(4);
    expect(await readonly.evaluateAll((cells: HTMLInputElement[]) => cells.map((c) => c.value))).toEqual(["1", "2", "3", "4"]);
    // the arrows still move in a read-only code
    await page.keyboard.press("ArrowRight");
    expect(await page.locator("#readonly").evaluate((host) => (host.shadowRoot!.activeElement as HTMLInputElement)?.getAttribute("aria-label"))).toBe("Character 3 of 4");
    expect((await events(page)).changes).toEqual([]);
  });

  test("a label names the group, setFocus() goes to the first empty cell, unstyled drops the skin", async ({ page }) => {
    await setup(
      page,
      `<label for="field">Verification code</label>
       <any-input-otp id="field" length="4" value="12"></any-input-otp>`,
    );
    await expect(page.locator("#field [part~='root']")).toHaveAttribute("aria-label", "Verification code");
    await expect(page.getByRole("group", { name: "Verification code" })).toBeVisible();
    await page.locator("#field").evaluate((host: any) => host.setFocus());
    await expect.poll(() => focusedCell(page)).toBe(2);
    const styled = await cell(page, 0).evaluate((c) => getComputedStyle(c).width);
    expect(styled).toBe("40px");
    await page.locator("#field").evaluate((host: any) => (host.unstyled = true));
    await expect(page.locator("#field")).toHaveClass(/any-unstyled/);
    await expect.poll(() => cell(page, 0).evaluate((c) => getComputedStyle(c).borderTopWidth)).toBe("0px");
  });
});
