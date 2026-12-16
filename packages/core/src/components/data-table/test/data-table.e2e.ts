import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

const setup = async (page: any) => {
  await page.setContent("<any-data-table></any-data-table>");
  await page.evaluate(() => {
    const table = document.querySelector("any-data-table") as any;
    table.columns = [
      { field: "name", header: "Name", sortable: true, filter: true },
      { field: "role", header: "Role" },
    ];
    table.value = [
      { name: "Ada", role: "Engineer" },
      { name: "Grace", role: "Admiral" },
      { name: "Linus", role: "Engineer" },
    ];
    table.selectionMode = "multiple";
    table.dataKey = "name";
    table.paginator = true;
    table.rows = 2;
  });
  await expect(page.locator("any-data-table")).toHaveClass(/hydrated/);
};

test.describe("any-data-table", () => {
  test("sorts, filters and selects rows", async ({ page }) => {
    await setup(page);
    const table = page.locator("any-data-table");

    await table.locator(".any-data-table-sort").click();
    await expect(table.locator(".any-data-table-row").first()).toContainText("Ada");

    await table.locator(".any-data-table-filter input").fill("lin");
    await expect(table.locator(".any-data-table-row")).toHaveCount(1);
    await expect(table.locator(".any-data-table-row")).toContainText("Linus");

  });

  test("selects all filtered rows across pages with an indeterminate header", async ({ page }) => {
    await setup(page);
    const table = page.locator("any-data-table");
    const selectAll = table.locator(".any-data-table-select-all any-checkbox");
    const selectAllInput = selectAll.locator("input[type='checkbox']");

    await expect(selectAllInput).toHaveAttribute("aria-label", "Select all rows");

    // Select one row on page 1 -> header becomes mixed.
    await table.locator(".any-data-table-row").first().click();
    await expect(selectAllInput).toHaveAttribute("aria-checked", "mixed");

    // Filter to Ada + Grace (2 rows on one page) and select all of them.
    await table.locator(".any-data-table-filter input").fill("a");
    await expect(table.locator(".any-data-table-row")).toHaveCount(2);
    await selectAll.locator(".any-checkbox-box").click();
    await expect(selectAllInput).toHaveAttribute("aria-checked", "true");
    await expect(table.locator(".any-data-table-row[aria-selected='true']")).toHaveCount(2);

    const names = await page.evaluate(() =>
      (document.querySelector("any-data-table") as any).selection.map((row: any) => row.name)
    );
    expect(names.sort()).toEqual(["Ada", "Grace"]);

    await page.evaluate(() => (document.querySelector("any-data-table") as any).clearSelection());
    await expect(table.locator(".any-data-table-row[aria-selected='true']")).toHaveCount(0);
    await expect(selectAllInput).toHaveAttribute("aria-checked", "false");
  });

  test("moves between rows and toggles selection with the keyboard", async ({ page }) => {
    await setup(page);
    const table = page.locator("any-data-table");
    const rows = table.locator(".any-data-table-row");

    await rows.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(rows.nth(1)).toBeFocused();
    await page.keyboard.press("Space");
    await expect(rows.nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(rows.nth(1)).toHaveAttribute("aria-selected", "false");
    await page.keyboard.press("Home");
    await expect(rows.first()).toBeFocused();
  });

  test("filters through a column menu with the keyboard", async ({ page }) => {
    await page.setContent('<any-data-table filter-display="menu"></any-data-table>');
    await page.evaluate(() => {
      const table = document.querySelector("any-data-table") as any;
      table.columns = [
        { field: "name", header: "Name", filter: true },
        { field: "born", header: "Born", filter: true, filterType: "numeric" },
      ];
      table.value = [
        { name: "Ada", born: 1815 },
        { name: "Grace", born: 1906 },
        { name: "Linus", born: 1969 },
      ];
    });
    const table = page.locator("any-data-table");
    await expect(table).toHaveClass(/hydrated/);
    const rows = table.locator(".any-data-table-row");
    const menu = table.locator(".any-data-table-filter-menu");
    const nameButton = table.getByRole("button", { name: "Filter Name" });

    await nameButton.focus();
    await page.keyboard.press("Enter");
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("role", "dialog");
    await expect(nameButton).toHaveAttribute("aria-expanded", "true");

    // Focus lands in the value input; typing then Enter applies the filter.
    await expect(menu.locator(".any-data-table-filter-menu-value input")).toBeFocused();
    await page.keyboard.type("ra");
    await page.keyboard.press("Enter");
    await expect(menu).toBeHidden();
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText("Grace");
    await expect(table.getByRole("button", { name: "Filter Name (active)" })).toBeFocused();

    // Escape closes without applying; a click outside closes too.
    await table.getByRole("button", { name: "Filter Born" }).click();
    await expect(menu).toBeVisible();
    await expect(menu.locator(".any-data-table-filter-menu-value input")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(table.getByRole("button", { name: "Filter Born" })).toBeFocused();
    await expect(rows).toHaveCount(1);
    await table.getByRole("button", { name: "Filter Born" }).click();
    await expect(menu).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(menu).toBeHidden();

    await page.evaluate(() => (document.querySelector("any-data-table") as any).clearFilters());
    await expect(rows).toHaveCount(3);
  });

  test("shows and hides columns from the chooser and updates the footer", async ({ page }) => {
    await page.setContent("<any-data-table show-column-chooser></any-data-table>");
    await page.evaluate(() => {
      const table = document.querySelector("any-data-table") as any;
      table.columns = [
        { field: "name", header: "Name", hideable: false, aggregate: "count", footer: "People" },
        { field: "role", header: "Role" },
        { field: "born", header: "Born", align: "right", aggregate: "min", footer: "Earliest", aggregateFormat: String },
      ];
      table.value = [
        { name: "Ada", role: "Engineer", born: 1815 },
        { name: "Grace", role: "Admiral", born: 1906 },
      ];
    });
    const table = page.locator("any-data-table");
    await expect(table).toHaveClass(/hydrated/);
    const headers = table.locator(".any-data-table-header-cell");
    const chooser = table.locator(".any-data-table-column-chooser");
    await expect(headers).toHaveText(["Name", "Role", "Born"]);
    await expect(table.locator(".any-data-table-footer-cell")).toHaveText(["People2", "", "Earliest1815"]);

    const button = table.getByRole("button", { name: "Columns: 3 of 3 shown" });
    await button.click();
    await expect(chooser).toBeVisible();
    await expect(chooser).toHaveAttribute("role", "dialog");
    // "Name" is not hideable, so focus starts on "Role".
    const roleBox = chooser.locator("any-checkbox", { hasText: "Role" }).locator("input[type='checkbox']");
    await expect(roleBox).toBeFocused();
    await page.keyboard.press("Space");
    await expect(headers).toHaveText(["Name", "Born"]);
    await expect(table.locator(".any-data-table-footer-cell")).toHaveText(["People2", "Earliest1815"]);

    await page.keyboard.press("Escape");
    await expect(chooser).toBeHidden();
    await expect(table.getByRole("button", { name: "Columns: 2 of 3 shown" })).toBeFocused();

    await page.evaluate(() => (document.querySelector("any-data-table") as any).setColumnVisible("role", true));
    await expect(headers).toHaveText(["Name", "Role", "Born"]);
  });

  test("shows Skeleton rows while loading and clears filters from the empty state", async ({ page }) => {
    await page.setContent('<any-data-table loading density="compact" striped-rows></any-data-table>');
    await page.evaluate(() => {
      const table = document.querySelector("any-data-table") as any;
      table.columns = [
        { field: "name", header: "Name", filter: true },
        { field: "role", header: "Role" },
      ];
      table.value = [
        { name: "Ada", role: "Engineer" },
        { name: "Grace", role: "Admiral" },
        { name: "Linus", role: "Engineer" },
      ];
    });
    const table = page.locator("any-data-table");
    await expect(table).toHaveClass(/any-data-table-compact/);
    await expect(table.locator(".any-data-table-loading-row")).toHaveCount(5);
    await expect(table.locator(".any-data-table-loading-row any-skeleton").first()).toBeVisible();
    await expect(table.locator("table")).toHaveAttribute("aria-busy", "true");

    await page.evaluate(() => ((document.querySelector("any-data-table") as any).loading = false));
    const rows = table.locator(".any-data-table-row");
    await expect(rows).toHaveCount(3);
    await expect(table.locator("table")).not.toHaveAttribute("aria-busy", /.*/);
    const odd = await rows.nth(0).evaluate((row) => getComputedStyle(row).backgroundColor);
    const even = await rows.nth(1).evaluate((row) => getComputedStyle(row).backgroundColor);
    expect(even).not.toBe(odd);

    await table.locator(".any-data-table-filter input").pressSequentially("zzz");
    await expect(table.locator(".any-data-table-empty-message")).toHaveText("No rows match the filters.");
    await table.getByRole("button", { name: "Clear filters" }).click();
    await expect(rows).toHaveCount(3);
  });

  test("paginates and keeps the table responsive", async ({ page }) => {
    await setup(page);
    const table = page.locator("any-data-table");

    await expect(table.locator(".any-data-table-row")).toHaveCount(2);
    await table.locator(".any-paginator-next").click();
    await expect(table.locator(".any-data-table-row")).toHaveCount(1);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
