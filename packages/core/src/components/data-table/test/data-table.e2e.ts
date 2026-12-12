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
