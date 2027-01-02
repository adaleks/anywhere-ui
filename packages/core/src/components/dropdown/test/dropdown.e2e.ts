import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-dropdown", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-dropdown></any-dropdown>");

    await expect(page.locator("any-dropdown")).toHaveClass(/hydrated/);
  });

  test("keeps the root part while focused", async ({ page }) => {
    await page.setContent("<any-dropdown></any-dropdown>");
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);

    await picker.locator('.any-dropdown[part~="root"]').click();
    await expect(picker.locator('.any-dropdown[part~="root"]')).toContainText(/./);
    await expect(picker.locator('.any-dropdown[part~="root"]')).toHaveAttribute("part", /root/);
    await expect(picker.locator('.any-dropdown[part~="root"]')).toHaveAttribute("part", /\brootFocused\b/);
    // the any-dropdown-focused alias was removed in 1.0.0 (#386)
    await expect(picker.locator('.any-dropdown[part~="root"]')).not.toHaveAttribute("part", /any-dropdown/);
  });
  test("shows invalid border", async ({ page }) => {
    await page.setContent(
      '<any-dropdown invalid helper-text="This value is not valid"></any-dropdown>'
    );
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await expect(picker.locator(".any-dropdown")).toHaveCSS(
      "border-color",
      // --any-error of the default theme (#e4677e)
      "rgb(228, 103, 126)"
    );
    await expect(picker.locator(".any-dropdown-helper")).toHaveText(
      "This value is not valid"
    );
  });

  test("emits one valueChange per selection", async ({ page }) => {
    await page.setContent('<any-dropdown placeholder="Pick"></any-dropdown>');
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((dropdown: any) => {
      dropdown.options = ["A", "B", "C"].map((value) => ({ label: value, value }));
      (window as any).values = [];
      dropdown.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(event.detail.value)
      );
    });
    await picker.locator(".any-dropdown").click();
    await picker.locator('.any-listbox-item[aria-label="B"]').click();
    await expect.poll(() => page.evaluate(() => (window as any).values)).toEqual(["B"]);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => (window as any).values)).toEqual(["B"]);
  });
  test("picks options from the keyboard", async ({ page }) => {
    await page.setContent('<any-dropdown placeholder="Pick"></any-dropdown>');
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((dropdown: any) => {
      dropdown.options = [
        { label: "Core", value: "core" },
        { label: "Ops", value: "ops" },
        { label: "Design", value: "design" },
      ];
    });
    const box = picker.getByRole("combobox");
    await box.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(picker.locator(".any-dropdown-label")).toHaveText("Ops");
    await page.keyboard.press("Alt+ArrowDown");
    await expect(box).toHaveAttribute("aria-expanded", "true");
    await expect(picker.locator(".any-listbox-item", { hasText: "Design" })).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(box).toHaveAttribute("aria-expanded", "false");
    await expect(picker.locator(".any-dropdown-label")).toHaveText("Design");
    expect(await picker.evaluate((dropdown: any) => dropdown.value)).toBe("design");
  });

  test("the filter and the list of the open panel use the listbox keyboard (#306)", async ({ page }) => {
    await page.setContent('<any-dropdown placeholder="Pick" filter></any-dropdown>');
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((dropdown: any) => {
      dropdown.options = [
        { label: "New York", value: "ny" },
        { label: "New Delhi", value: "nd", disabled: true },
        { label: "Newcastle", value: "nc" },
        { label: "Rome", value: "rm" },
      ];
    });
    const box = picker.getByRole("combobox");
    await box.focus();
    await page.keyboard.press("Alt+ArrowDown");
    const filter = picker.locator("input.any-listbox-filter");
    await expect(filter).toBeFocused();
    // Space types into the filter instead of closing the panel.
    await page.keyboard.type("New ");
    await expect(filter).toHaveValue("New ");
    await expect(box).toHaveAttribute("aria-expanded", "true");
    await expect(picker.locator(".any-listbox-item")).toHaveCount(2); // New York, New Delhi

    await filter.fill("new");
    await page.keyboard.press("ArrowDown");
    const list = picker.locator(".any-listbox-list-wrapper");
    await expect(list).toBeFocused();
    await page.keyboard.press("ArrowDown"); // skips the disabled New Delhi
    await expect(list).toHaveAttribute("aria-activedescendant", /.+/);
    await page.keyboard.press("Enter");
    await expect(box).toHaveAttribute("aria-expanded", "false");
    await expect(picker.locator(".any-dropdown-label")).toHaveText("Newcastle");
    expect(await picker.evaluate((dropdown: any) => dropdown.value)).toBe("nc");

    // Escape inside the panel closes it.
    await box.focus();
    await page.keyboard.press("Alt+ArrowDown");
    await expect(filter).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(box).toHaveAttribute("aria-expanded", "false");
    expect(await picker.evaluate((dropdown: any) => dropdown.value)).toBe("nc");
  });

  test("a value of 0 is chosen, shown and submitted (#472)", async ({ page }) => {
    await page.setContent('<form><any-dropdown name="count"></any-dropdown></form>');
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((dropdown: any) => {
      dropdown.options = [{ label: "None", value: 0 }, { label: "One", value: 1 }];
      dropdown.value = 1;
    });
    const box = picker.locator('[role="combobox"]');
    await expect(box.locator(".any-dropdown-label")).toHaveText("One");
    await box.click();
    await picker.locator(".any-listbox-item").first().click();
    await expect(box.locator(".any-dropdown-label")).toHaveText("None");
    expect(await picker.evaluate((dropdown: any) => dropdown.value)).toBe(0);
    await expect.poll(() => page.evaluate(() => new FormData(document.querySelector("form")!).get("count"))).toBe("0");
  });

  test("is one named Tab stop; Home, End and typed text pick an option (#472)", async ({ page }) => {
    await page.setContent('<button id="before">a</button><any-dropdown aria-label="City"></any-dropdown><button id="after">b</button>');
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((dropdown: any) => {
      dropdown.options = ["Belgrade", "Berlin", "New Delhi", "New York", "Nis"].map((label) => ({ label, value: label, disabled: label === "Berlin" }));
    });
    const box = picker.getByRole("combobox", { name: "City" });
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(box).toBeFocused();

    await page.keyboard.press("End");
    await expect(box.locator(".any-dropdown-label")).toHaveText("Nis");
    await page.keyboard.press("Home");
    await expect(box.locator(".any-dropdown-label")).toHaveText("Belgrade");
    await page.keyboard.type("new y");
    await expect(box.locator(".any-dropdown-label")).toHaveText("New York");
    await expect(box).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
  });

  test("the open list starts at the chosen option (#472)", async ({ page }) => {
    await page.setContent("<any-dropdown></any-dropdown>");
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((dropdown: any) => {
      dropdown.options = Array.from({ length: 60 }, (_, value) => ({ label: `Minute ${value}`, value }));
      dropdown.value = 45;
    });
    await picker.locator('[role="combobox"]').click();
    await expect(picker.locator(".any-listbox-item").nth(45)).toBeInViewport();
  });
});
