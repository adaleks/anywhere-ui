import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-multiselect", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-multiselect></any-multiselect>");

    await expect(page.locator("any-multiselect")).toHaveClass(/hydrated/);
  });

  test("shows invalid border", async ({ page }) => {
    await page.setContent(
      '<any-multiselect invalid helper-text="This value is not valid"></any-multiselect>'
    );
    const picker = page.locator("any-multiselect");
    await expect(picker).toHaveClass(/hydrated/);
    await expect(picker.locator(".any-multiselect")).toHaveCSS(
      "border-color",
      // --any-error of the default theme (#e4677e)
      "rgb(228, 103, 126)"
    );
    await expect(picker.locator(".any-multiselect-helper")).toHaveText(
      "This value is not valid"
    );
  });

  test("works with the keyboard only (#306)", async ({ page }) => {
    await page.setContent(
      '<button id="before">before</button><any-multiselect placeholder="Cities"></any-multiselect><button id="after">after</button>'
    );
    const picker = page.locator("any-multiselect");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((multiselect: any) => {
      multiselect.options = [
        { label: "Belgrade", value: "bg" },
        { label: "Novi Sad", value: "ns", disabled: true },
        { label: "Nis", value: "ni" },
      ];
      (window as any).values = [];
      multiselect.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(event.detail.value)
      );
    });
    const field = picker.getByRole("combobox");
    const list = picker.locator(".any-listbox-list-wrapper");
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(field).toBeFocused();

    // The panel opens with the focus in its filter; Arrow Down moves into the list.
    const filter = picker.locator("input.any-listbox-filter");
    await page.keyboard.press("ArrowDown");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await expect(filter).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(list).toBeFocused();
    await expect(list).toHaveAttribute("aria-multiselectable", "true");
    await page.keyboard.press(" ");
    await page.keyboard.press("ArrowDown"); // skips the disabled Novi Sad
    await page.keyboard.press(" ");
    await expect.poll(() => page.evaluate(() => (window as any).values)).toEqual([["bg"], ["bg", "ni"]]);
    await expect(picker.locator(".any-multiselect-label")).toHaveText("Belgrade, Nis");

    await page.keyboard.press("Escape");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(field).toBeFocused();

    // Tab moves through the panel (filter, list) and closes it once the focus leaves.
    await page.keyboard.press("Enter");
    await expect(filter).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(list).toBeFocused();
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
    await expect(field).toHaveAttribute("aria-expanded", "false");
  });

  test("without a filter the keyboard opens the panel into the list", async ({ page }) => {
    await page.setContent('<any-multiselect placeholder="Cities"></any-multiselect>');
    const picker = page.locator("any-multiselect");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((multiselect: any) => {
      multiselect.filter = false;
      multiselect.showToggleAll = false;
      multiselect.options = [
        { label: "Belgrade", value: "bg" },
        { label: "Nis", value: "ni" },
      ];
    });
    await picker.getByRole("combobox").focus();
    await page.keyboard.press(" ");
    await expect(picker.locator(".any-listbox-list-wrapper")).toBeFocused();
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await expect.poll(() => picker.evaluate((multiselect: any) => multiselect.value)).toEqual(["ni"]);
  });

  test("a disabled multiselect does not open from the keyboard", async ({ page }) => {
    await page.setContent('<any-multiselect disabled placeholder="Cities"></any-multiselect>');
    const picker = page.locator("any-multiselect");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((multiselect: any) => {
      multiselect.options = [{ label: "Belgrade", value: "bg" }];
    });
    const field = picker.getByRole("combobox");
    await field.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press(" ");
    await expect(field).toHaveAttribute("aria-expanded", "false");
  });
});
