import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const setup = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  for (const host of await page.locator("any-input-mask").all()) await expect(host).toHaveClass(/hydrated/);
};

/** Records the events of `#field` on the window. */
const recordEvents = (page: Page) =>
  page.evaluate(() => {
    const field = document.querySelector("#field")!;
    (window as any).changes = [];
    (window as any).completes = [];
    field.addEventListener("valueChange", (event: CustomEvent) => (window as any).changes.push(event.detail));
    field.addEventListener("aOnComplete", (event: CustomEvent) => (window as any).completes.push(event.detail.value));
  });

const events = (page: Page) =>
  page.evaluate(() => ({ changes: (window as any).changes as unknown[], completes: (window as any).completes as unknown[] }));

const caret = (page: Page) => page.locator("#field input").evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd]);

const value = (page: Page) => page.locator("#field").evaluate((host: any) => host.value);

test.describe("any-input-mask", () => {
  test("shows the mask on focus, types the literals itself and leaves out what does not fit", async ({ page }) => {
    await setup(
      page,
      `<button id="before">Before</button>
       <any-input-mask id="field" mask="(999) 999-9999" placeholder="(555) 123-4567"></any-input-mask>
       <button id="after">After</button>`,
    );
    await recordEvents(page);
    const input = page.locator("#field input");
    await expect(input).toHaveValue("");
    await expect(input).toHaveAttribute("placeholder", "(555) 123-4567");
    await expect(input).toHaveAttribute("inputmode", "numeric");

    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("(___) ___-____");
    expect(await caret(page)).toEqual([1, 1]);

    await page.keyboard.type("555x-1");
    await expect(input).toHaveValue("(555) 1__-____");
    expect(await caret(page)).toEqual([7, 7]);
    expect(await value(page)).toBe("(555) 1");

    await page.keyboard.type("234567");
    await expect(input).toHaveValue("(555) 123-4567");
    // the field is full: more typing changes nothing
    await page.keyboard.type("8");
    await expect(input).toHaveValue("(555) 123-4567");
    // one change per character that fit, one complete event
    expect(await events(page)).toEqual({
      changes: ["(5", "(55", "(555", "(555) 1", "(555) 12", "(555) 123", "(555) 123-4", "(555) 123-45", "(555) 123-456", "(555) 123-4567"],
      completes: ["(555) 123-4567"],
    });

    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
    await expect(input).toHaveValue("(555) 123-4567");
  });

  test("Backspace and Delete over a literal remove the digit next to it; typing in the middle moves the rest", async ({ page }) => {
    await setup(page, `<any-input-mask id="field" mask="(999) 999-9999" value="5551234567"></any-input-mask>`);
    const input = page.locator("#field input");
    await input.focus();
    // the complete value is selected: move to after ") "
    await input.evaluate((element: HTMLInputElement) => element.setSelectionRange(6, 6));
    await page.keyboard.press("Backspace");
    await expect(input).toHaveValue("(551) 234-567_");
    expect(await caret(page)).toEqual([3, 3]);

    // Delete on the literal ")" removes the digit after it
    await input.evaluate((element: HTMLInputElement) => element.setSelectionRange(4, 4));
    await page.keyboard.press("Delete");
    await expect(input).toHaveValue("(551) 345-67__");

    // typing at the start moves the rest along
    await input.evaluate((element: HTMLInputElement) => element.setSelectionRange(1, 1));
    await page.keyboard.type("9");
    await expect(input).toHaveValue("(955) 134-567_");
    expect(await caret(page)).toEqual([2, 2]);

    // a selection is replaced
    await input.evaluate((element: HTMLInputElement) => element.setSelectionRange(1, 4));
    await page.keyboard.type("2");
    await expect(input).toHaveValue("(213) 456-7___");
    expect(await value(page)).toBe("(213) 456-7");
  });

  test("a paste keeps what fits, a click past the typed characters lands after them, and undo is off", async ({ page }) => {
    await setup(page, `<any-input-mask id="field" mask="(999) 999-9999? x99999"></any-input-mask>`);
    await recordEvents(page);
    const input = page.locator("#field input");
    await input.click();
    // insertText is what a paste or an input method's commit does
    await page.keyboard.insertText("+1 (212) 555-0100");
    await expect(input).toHaveValue("(121) 255-5010 x0____");
    expect(await value(page)).toBe("(121) 255-5010 x0");
    // the paste fills the required part: one complete event with the value
    expect((await events(page)).completes).toEqual(["(121) 255-5010 x0"]);

    await input.evaluate((element: HTMLInputElement) => element.setSelectionRange(0, element.value.length));
    await page.keyboard.insertText("(212) 555-0100");
    await expect(input).toHaveValue("(212) 555-0100 x_____");

    await page.keyboard.press("ControlOrMeta+z");
    await expect(input).toHaveValue("(212) 555-0100 x_____");

    // clear it and click at the end: the caret goes to the first empty place
    await input.evaluate((element: HTMLInputElement) => element.setSelectionRange(0, element.value.length));
    await page.keyboard.press("Backspace");
    await expect(input).toHaveValue("(___) ___-____ x_____");
    const box = (await input.boundingBox())!;
    await page.mouse.click(box.x + box.width - 8, box.y + box.height / 2);
    await expect.poll(() => caret(page)).toEqual([1, 1]);
  });

  test("autoClear empties an incomplete value on blur; without it the form sees :invalid", async ({ page }) => {
    await setup(
      page,
      `<form>
         <any-input-mask id="field" name="cleared" mask="999-999"></any-input-mask>
         <any-input-mask id="kept" name="kept" mask="999-999" auto-clear="false" slot-char="#"></any-input-mask>
         <button>Submit</button>
       </form>`,
    );
    await recordEvents(page);
    await page.locator("#field input").click();
    await page.keyboard.type("12");
    await page.locator("#kept input").click();
    await expect(page.locator("#field input")).toHaveValue("");
    expect((await events(page)).changes).toEqual(["1", "12", null]);

    await page.keyboard.type("12");
    await page.locator("button").focus();
    await expect(page.locator("#kept input")).toHaveValue("12#-###");
    await expect(page.locator("#kept")).toHaveJSProperty("value", "12");
    const state = () =>
      page.evaluate(() => ({
        invalid: Array.from(document.querySelectorAll("any-input-mask:invalid")).map((host) => host.id),
        data: Object.fromEntries(new FormData(document.querySelector("form")!)),
      }));
    await expect.poll(state).toEqual({ invalid: ["kept"], data: { cleared: "", kept: "12" } });

    await page.locator("#kept input").click();
    await page.keyboard.press("End");
    await page.keyboard.type("3456");
    await expect.poll(state).toEqual({ invalid: [], data: { cleared: "", kept: "123-456" } });
  });

  test("disabled blocks typing and setFocus, readonly keeps the value, and unmask submits the digits", async ({ page }) => {
    await setup(
      page,
      `<form>
         <any-input-mask id="disabled" name="disabled" mask="9999" value="1234" disabled></any-input-mask>
         <any-input-mask id="readonly" name="readonly" mask="9999" value="1234" readonly></any-input-mask>
         <any-input-mask id="field" name="card" mask="9999 9999" unmask></any-input-mask>
       </form>`,
    );
    const disabled = page.locator("#disabled input");
    await expect(disabled).toBeDisabled();
    await page.locator("#disabled").evaluate((host: any) => host.setFocus());
    await expect(disabled).not.toBeFocused();

    const readonly = page.locator("#readonly input");
    await readonly.focus();
    await page.keyboard.type("9");
    await page.keyboard.press("Backspace");
    await expect(readonly).toHaveValue("1234");

    await page.locator("#field input").click();
    await page.keyboard.type("12345678");
    await expect(page.locator("#field input")).toHaveValue("1234 5678");
    await expect(page.locator("#field")).toHaveJSProperty("value", "12345678");
    // the form has the value at once, before the next render
    expect(await page.evaluate(() => Object.fromEntries(new FormData(document.querySelector("form")!)))).toEqual({
      readonly: "1234",
      card: "12345678",
    });
    // the other form of the value is read too
    await page.locator("#field").evaluate((host: any) => (host.value = "8765 4321"));
    await expect(page.locator("#field")).toHaveJSProperty("value", "87654321");
  });

  test("unstyled drops the skin and keeps the field working", async ({ page }) => {
    await setup(page, `<any-input-mask id="field" mask="99-99" unstyled></any-input-mask>`);
    await expect(page.locator("#field")).toHaveClass(/any-unstyled/);
    const input = page.locator("#field input");
    const style = await input.evaluate((element) => {
      const computed = getComputedStyle(element);
      return { border: computed.borderTopWidth, padding: computed.paddingLeft, background: computed.backgroundColor };
    });
    expect(style).toEqual({ border: "0px", padding: "0px", background: "rgba(0, 0, 0, 0)" });
    await input.click();
    await page.keyboard.type("1234");
    await expect(input).toHaveValue("12-34");
  });
});
