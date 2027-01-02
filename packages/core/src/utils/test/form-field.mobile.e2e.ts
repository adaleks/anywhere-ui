import { expect } from "@playwright/test";
import { test } from "./playwright";
import { setMobileContent } from "./mobile";

// The shared label and slots of the form fields (#431) on a phone.

test.describe("form field mobile", () => {
  for (const tag of ["any-input-text", "any-password", "any-dropdown", "any-multiselect", "any-date-picker", "any-autocomplete"]) {
    test(`${tag}: the slots are touch-sized and the page does not scroll sideways`, async ({ page }) => {
      await setMobileContent(
        page,
        `<${tag} id="field" label="City" float-label="on" style="display: block; width: 100%">
           <i slot="fieldStart">i</i><button slot="fieldEnd" type="button">x</button>
         </${tag}>`,
      );
      const end = page.locator('#field [part~="fieldEnd"]');
      await expect(end).toBeVisible();
      await expect.poll(async () => (await end.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }

  test("the sheet of a Dropdown takes the label as its title", async ({ page }) => {
    await setMobileContent(page, '<any-dropdown id="field" label="City" float-label="over"></any-dropdown>');
    await page.locator("#field").evaluate((element: any) => (element.options = [{ label: "Nis", value: "ni" }]));
    await page.locator("#field").tap();
    await expect(page.getByRole("dialog", { name: "City" })).toBeVisible();
  });
});
