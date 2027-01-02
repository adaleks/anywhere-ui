import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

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

  test("loads pages lazily and debounces typed filters", async ({ page }) => {
    await page.setContent('<any-data-table lazy paginator rows="2" filter-delay="200"></any-data-table>');
    await page.evaluate(() => {
      const all = ["Ada", "Grace", "Linus", "Margaret", "Alan"].map((name, index) => ({ id: index + 1, name }));
      const table = document.querySelector("any-data-table") as any;
      (window as any).requests = [];
      table.columns = [
        { field: "id", header: "ID", sortable: true },
        { field: "name", header: "Name", sortable: true, filter: true },
      ];
      table.addEventListener("aOnLazyLoad", (event: any) => {
        const { first, rows, sortField, sortOrder, filters } = event.detail;
        (window as any).requests.push(event.detail);
        let result = all.filter((row) =>
          filters.name ? row.name.toLowerCase().includes(filters.name.value.toLowerCase()) : true
        );
        if (sortField) {
          result = [...result].sort((a, b) => (a[sortField] > b[sortField] ? 1 : -1) * sortOrder);
        }
        table.value = result.slice(first, first + rows);
        table.totalRecords = result.length;
      });
      // The first request went out before this listener existed: ask again.
      table.reload();
    });
    const table = page.locator("any-data-table");
    const rows = table.locator(".any-data-table-row");
    const requests = () => page.evaluate(() => (window as any).requests);
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText("Ada");
    await expect(table.locator("any-paginator")).toContainText("3");

    await table.locator("any-paginator").getByRole("button", { name: "Page 3" }).click();
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText("Alan");
    expect((await requests()).at(-1)).toMatchObject({ page: 3, first: 4, rows: 2 });

    // Typing makes one request once the user stops, and resets to page 1.
    const before = (await requests()).length;
    await table.locator(".any-data-table-filter input").pressSequentially("ra", { delay: 50 });
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText("Grace");
    expect((await requests()).length).toBe(before + 1);
    expect((await requests()).at(-1)).toMatchObject({
      page: 1,
      filters: { name: { value: "ra", matchMode: "contains" } },
    });
  });

  test("sorts by several columns with Ctrl+click", async ({ page }) => {
    await page.setContent('<any-data-table sort-mode="multiple"></any-data-table>');
    await page.evaluate(() => {
      const table = document.querySelector("any-data-table") as any;
      table.columns = [
        { field: "team", header: "Team", sortable: true },
        { field: "name", header: "Name", sortable: true },
      ];
      table.value = [
        { team: "B", name: "Zed" },
        { team: "A", name: "Yan" },
        { team: "B", name: "Amy" },
        { team: "A", name: "Bob" },
        { team: "A", name: "Cid" },
      ];
    });
    const table = page.locator("any-data-table");
    const names = () => table.locator(".any-data-table-row td:nth-child(2)").allTextContents();
    const sort = table.locator(".any-data-table-sort");

    await sort.nth(0).click();
    await expect.poll(names).toEqual(["Yan", "Bob", "Cid", "Zed", "Amy"]);
    await sort.nth(1).click({ modifiers: ["Control"] });
    await expect.poll(names).toEqual(["Bob", "Cid", "Yan", "Amy", "Zed"]);
    await expect(table.locator(".any-data-table-sort-badge")).toHaveCount(2);
    await expect(table.locator("th").nth(0)).toHaveAttribute("aria-sort", "ascending");

    await sort.nth(1).click({ modifiers: ["Control"] });
    await expect.poll(names).toEqual(["Yan", "Cid", "Bob", "Zed", "Amy"]);

    // A plain click sorts by that column alone.
    await sort.nth(1).click();
    await expect(table.locator(".any-data-table-sort-badge")).toHaveCount(0);
    await expect.poll(names).toEqual(["Amy", "Bob", "Cid", "Yan", "Zed"]);
  });

  test("filters a date column from the menu calendar and removes filter chips", async ({ page }) => {
    await page.setContent("<any-data-table show-filter-chips></any-data-table>");
    await page.evaluate(() => {
      const table = document.querySelector("any-data-table") as any;
      table.columns = [
        { field: "name", header: "Name", filter: true },
        { field: "joined", header: "Joined", filter: true, filterType: "date", filterMatchMode: "between" },
      ];
      table.value = [
        { name: "Ada", joined: new Date(2024, 5, 3) },
        { name: "Grace", joined: new Date(2024, 5, 12) },
        { name: "Linus", joined: "2024-06-20" },
      ];
      table.filters = { joined: { value: [new Date(2024, 5, 10), null], matchMode: "between" } };
    });
    const table = page.locator("any-data-table");
    const rows = table.locator(".any-data-table-row");
    const chips = table.locator(".any-data-table-filter-chip");
    await expect(rows).toHaveCount(2);
    await expect(chips).toHaveCount(1);
    expect(await chips.first().evaluate((chip: any) => chip.label)).toMatch(/^Joined: from /);

    // The row shows a summary; the calendar opens inline in the menu, focused.
    const summary = table.locator(".any-data-table-filter-summary");
    await expect(summary).toContainText("from");
    await summary.click();
    const menu = table.locator(".any-data-table-filter-menu");
    await expect(menu).toBeVisible();
    const calendar = menu.locator("any-date-picker");
    await expect(calendar.locator(".any-date-picker-inline, .any-date-picker-panel").first()).toBeVisible();
    await expect(calendar.locator('[data-date][tabindex="0"]')).toBeFocused();
    // data-date keys are "year-monthIndex-day".
    await calendar.locator('[data-date="2024-5-1"]').click();
    await calendar.locator('[data-date="2024-5-5"]').click();
    await menu.getByText("Apply").click();
    await expect(menu).toBeHidden();
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText("Ada");

    // Remove one filter with its chip, then all of them with "Clear all".
    const nameFilter = table.locator(".any-data-table-filter input").first();
    await nameFilter.fill("zz");
    await expect(chips).toHaveCount(2);
    await expect(rows).toHaveCount(0);
    await chips.first().locator(".any-chip-remove-icon").click();
    await expect(chips).toHaveCount(1);
    await expect(rows).toHaveCount(1);
    await nameFilter.fill("zz");
    await expect(chips).toHaveCount(2);
    await table.locator(".any-data-table-filter-chips-clear").click();
    await expect(chips).toHaveCount(0);
    await expect(rows).toHaveCount(3);
  });

  test("restores the saved state on the next load", async ({ page }) => {
    const mount = async () => {
      await page.setContent('<any-data-table state-key="e2e-people" paginator rows="1"></any-data-table>');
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
      });
      await expect(page.locator("any-data-table")).toHaveClass(/hydrated/);
    };
    await mount();
    await page.evaluate(() => localStorage.removeItem("e2e-people"));
    await mount();
    const table = page.locator("any-data-table");
    await table.locator(".any-data-table-sort").click();
    await table.locator(".any-data-table-sort").click();
    await table.locator("any-paginator").getByRole("button", { name: "Page 2" }).click();
    await expect(table.locator(".any-data-table-row")).toContainText("Grace");

    // Load the table again: sorting and page come back.
    await mount();
    await expect(table.locator(".any-data-table-row")).toContainText("Grace");
    await expect(table.locator("th").first()).toHaveAttribute("aria-sort", "descending");
    expect(await page.evaluate(() => (document.querySelector("any-data-table") as any).getState())).toMatchObject({
      page: 2,
      sortField: "name",
      sortOrder: -1,
    });
    await page.evaluate(() => (document.querySelector("any-data-table") as any).clearState());
    expect(await page.evaluate(() => localStorage.getItem("e2e-people"))).toBeNull();
  });
  const mountPeople = async (page: any, extra: string) => {
    await page.setContent("<any-data-table></any-data-table>");
    await page.evaluate((extraProps: string) => {
      const table = document.querySelector("any-data-table") as any;
      (window as any).log = [];
      Object.assign(table, {
        columns: [
          { field: "name", header: "Name" },
          { field: "team", header: "Team" },
          { field: "age", header: "Age", align: "right" },
        ],
        value: [
          { id: 1, name: "Ada", team: "Core", age: 36 },
          { id: 2, name: "Grace", team: "Ops", age: 45 },
          { id: 3, name: "Linus", team: "Core", age: 28 },
          { id: 4, name: "Ken", team: "Ops", age: 51 },
        ],
        dataKey: "id",
      });
      // eslint-disable-next-line no-new-func
      new Function("table", extraProps)(table);
    }, extra);
    await expect(page.locator("any-data-table")).toHaveClass(/hydrated/);
    return page.locator("any-data-table");
  };

  test("selects a row range with Shift+click and reports row events", async ({ page }) => {
    const table = await mountPeople(
      page,
      `table.selectionMode = "multiple";
      table.addEventListener("aOnRowDblClick", (e) => window.log.push("dbl " + e.detail.row.name));
      table.addEventListener("aOnRowContextMenu", (e) => {
        e.detail.originalEvent.preventDefault();
        window.log.push("ctx " + e.detail.row.name);
      });`
    );
    const rows = table.locator(".any-data-table-row");
    await rows.nth(0).click();
    await rows.nth(2).click({ modifiers: ["Shift"] });
    await expect(rows.nth(1)).toHaveAttribute("aria-selected", "true");
    expect(
      await page.evaluate(() =>
        (document.querySelector("any-data-table") as any).selection.map((row: any) => row.name)
      )
    ).toEqual(["Ada", "Grace", "Linus"]);

    await rows.nth(3).click({ button: "right" });
    await expect(rows.nth(3)).toHaveClass(/any-data-table-row-contextmenu/);
    await rows.nth(3).dblclick();
    expect(await page.evaluate(() => (window as any).log)).toEqual(["ctx Ken", "dbl Ken"]);
  });

  test("moves and selects cells with the keyboard", async ({ page }) => {
    const table = await mountPeople(page, `table.selectionMode = "cell";`);
    const cell = (row: number, col: number) =>
      table.locator(".any-data-table-row").nth(row).locator("td").nth(col);
    await cell(0, 0).click();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Shift+ArrowDown");
    await expect(cell(1, 1)).toBeFocused();
    await expect(cell(1, 1)).toHaveAttribute("aria-selected", "true");
    await expect(cell(0, 0)).toHaveAttribute("aria-selected", "true");
    await expect(cell(0, 2)).toHaveAttribute("aria-selected", "false");
    await page.keyboard.press("Control+End");
    await expect(cell(3, 2)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(table.locator('td[aria-selected="true"]')).toHaveCount(1);
  });

  test("expands rows and collapses row groups", async ({ page }) => {
    const table = await mountPeople(
      page,
      `table.columns = [{ expander: true }, ...table.columns];
      table.rowExpansion = (row) => "Details of " + row.name;
      table.groupRowsBy = "team";
      table.expandableRowGroups = true;`
    );
    await table.getByRole("button", { name: "Expand Linus" }).click();
    await expect(table.locator(".any-data-table-row-expansion")).toHaveText("Details of Linus");
    await table.locator(".any-data-table-row").first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(table.locator(".any-data-table-row-expansion")).toHaveCount(2);

    await table.getByRole("button", { name: /Collapse group Core/ }).click();
    await expect(table.locator(".any-data-table-row")).toHaveCount(2);
    await expect(table.locator(".any-data-table-row-expansion")).toHaveCount(0);
    await table.getByRole("button", { name: /Expand group Core/ }).click();
    await expect(table.locator(".any-data-table-row")).toHaveCount(4);
  });

  test("reorders rows by dragging the handle and with the keyboard", async ({ page }) => {
    const table = await mountPeople(page, `table.columns = [{ rowReorder: true }, ...table.columns];`);
    const names = () =>
      page.evaluate(() =>
        (document.querySelector("any-data-table") as any).value.map((row: any) => row.name)
      );
    const handle = table.getByRole("button", { name: "Move Ken" });
    const box = await handle.boundingBox();
    const first = await table.locator(".any-data-table-row").first().boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y - 10, { steps: 3 });
    await page.mouse.move(box.x + box.width / 2, first.y + 4, { steps: 6 });
    await page.mouse.up();
    await expect.poll(names).toEqual(["Ken", "Ada", "Grace", "Linus"]);
    // Wait for the re-render: rows reuse their elements, so a stale handle would be Ken's.
    await expect(table.locator(".any-data-table-row").first()).toContainText("Ken");

    await table.getByRole("button", { name: "Move Ada" }).focus();
    await page.keyboard.press("ArrowDown");
    await expect.poll(names).toEqual(["Ken", "Grace", "Ada", "Linus"]);
    // Focus follows the moved row's handle.
    await expect(table.getByRole("button", { name: "Move Ada" })).toBeFocused();
    await expect(table.locator(".any-data-table-announcement")).toHaveText("Ada moved to position 3 of 4");
  });
  test("resizes a column by dragging its resizer", async ({ page }) => {
    const table = await mountPeople(
      page,
      `table.resizableColumns = true;
      table.columns = table.columns.map((column) => ({ ...column, minWidth: 80 }));
      table.addEventListener("aOnColumnResize", (e) => window.log.push(e.detail.column + " " + e.detail.width));`
    );
    const name = table.locator('th[data-column-key="name"]');
    const team = table.locator('th[data-column-key="team"]');
    const before = (await name.boundingBox()).width;
    const teamBefore = (await team.boundingBox()).width;
    const resizer = table.getByRole("separator", { name: "Resize Name column" });
    const box = await resizer.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 50, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    const after = (await name.boundingBox()).width;
    expect(after - before).toBeGreaterThan(40);
    // Fit mode: the neighbour gave the space, the table kept its width.
    expect(teamBefore - (await team.boundingBox()).width).toBeGreaterThan(40);
    expect(await page.evaluate(() => (window as any).log.length)).toBe(1);
    await expect(resizer).toHaveAttribute("aria-valuenow", String(Math.round(after)));
    // The drag did not sort or reorder anything.
    await expect(table.locator(".any-data-table-row").first()).toContainText("Ada");
  });

  test("reorders columns by dragging a header and with Alt+Arrow keys", async ({ page }) => {
    const table = await mountPeople(
      page,
      `table.reorderableColumns = true;
      table.columns = table.columns.map((column) => ({ ...column, sortable: true }));`
    );
    const keys = () =>
      table.locator("th[data-column-key]").evaluateAll((cells) => cells.map((cell) => cell.getAttribute("data-column-key")));
    const name = await table.locator('th[data-column-key="name"]').boundingBox();
    const age = await table.locator('th[data-column-key="age"]').boundingBox();
    await page.mouse.move(name.x + 20, name.y + name.height / 2);
    await page.mouse.down();
    await page.mouse.move(name.x + 40, name.y + name.height / 2, { steps: 3 });
    await page.mouse.move(age.x + age.width - 10, age.y + age.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect.poll(keys).toEqual(["team", "age", "name"]);
    // The click that ended the drag did not sort.
    await expect(table.locator('th[data-column-key="name"]')).toHaveAttribute("aria-sort", "none");

    await table.locator('th[data-column-key="name"] .any-data-table-sort').focus();
    await page.keyboard.press("Alt+ArrowLeft");
    await expect.poll(keys).toEqual(["team", "name", "age"]);
    await expect(table.locator('th[data-column-key="name"] .any-data-table-sort')).toBeFocused();
    await expect(table.locator(".any-data-table-announcement")).toHaveText("Name moved to position 2 of 3");
  });

  test("keeps pinned columns in view while the table scrolls", async ({ page }) => {
    await page.setViewportSize({ width: 420, height: 800 });
    const table = await mountPeople(
      page,
      // a narrow window: "auto" (the default) would show the stacked cards (#385)
      `table.deviceMode = "desktop";
      table.selectionMode = "multiple";
      table.columns = [
        { field: "name", header: "Name", frozen: true, minWidth: 120 },
        { field: "team", header: "Team", minWidth: 220 },
        { field: "id", header: "Id", minWidth: 220 },
        { field: "age", header: "Age", frozen: "end", minWidth: 90, align: "right" },
      ];`
    );
    const container = table.locator(".any-data-table-container");
    // the table first rendered the cards; wait for the desktop layout to overflow
    await expect(table).toHaveAttribute("data-any-device-mode", "desktop");
    await expect.poll(() => container.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    const containerBox = await container.boundingBox();
    await container.evaluate((el) => (el.scrollLeft = el.scrollWidth));
    const name = table.locator(".any-data-table-row").first().locator("td").nth(1);
    const age = table.locator(".any-data-table-row").first().locator("td").last();
    // Name sits right after the pinned selection column. Poll for that position: the
    // sticky offsets are measured after a render, and a cell that scrolled out to the
    // left (a negative offset) is not pinned yet, though it also passes "< 80".
    await expect
      .poll(async () => {
        const offset = Math.round((await name.boundingBox()).x - containerBox.x);
        return offset >= 30 && offset < 80;
      })
      .toBe(true);
    const ageBox = await age.boundingBox();
    expect(Math.abs(ageBox.x + ageBox.width - (containerBox.x + containerBox.width))).toBeLessThan(4);
    await container.evaluate((el) => (el.scrollLeft = 0));
    await expect(table.locator('th[data-column-key="age"]')).toBeInViewport();
  });
  const editColumns = `table.columns = [
    { field: "name", header: "Name", editor: "text", required: true },
    {
      field: "team",
      header: "Team",
      editor: "dropdown",
      editorProps: { options: ["Core", "Ops", "Design"].map((value) => ({ label: value, value })) },
    },
    { field: "age", header: "Age", align: "right", editor: "number", validator: (v) => (v < 18 ? "Too young" : null) },
  ];
  ["aOnEditInit", "aOnEditComplete", "aOnEditCancel"].forEach((name) =>
    table.addEventListener(name, (e) => window.log.push(name + " " + (e.detail.field || "") + " " + JSON.stringify(e.detail.changes || {})))
  );`;
  const names = (page: any) =>
    page.evaluate(() => (document.querySelector("any-data-table") as any).value.map((row: any) => [row.name, row.team, row.age]));

  test("edits cells from the keyboard: Enter, Tab, validation and Escape", async ({ page }) => {
    const table = await mountPeople(page, `table.editMode = "cell";` + editColumns);
    const nameCell = table.locator('.any-data-table-row[data-row-index="0"] > td').first();
    await nameCell.click();
    const input = table.locator(".any-data-table-cell-editing > .any-data-table-editor > any-input-text input");
    await expect(input).toBeFocused();
    await page.keyboard.press("Control+A");
    await page.keyboard.type("Ada Lovelace");
    await page.keyboard.press("Enter");
    await expect(nameCell).toBeFocused();
    await expect(nameCell).toHaveText("Ada Lovelace");

    // F2 opens the focused cell; Tab saves and moves on (Team, then Age).
    await page.keyboard.press("F2");
    await expect(input).toBeFocused();
    await page.keyboard.press("Tab");
    // Focus moves into each editor once it has rendered.
    await expect(table.locator(".any-data-table-cell-editing any-dropdown [role=combobox]")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Tab");
    const age = table.locator(".any-data-table-cell-editing any-input-number input");
    await expect(age).toBeFocused();
    await page.keyboard.press("Control+A");
    await page.keyboard.type("12");
    await page.keyboard.press("Enter");
    await expect(table.locator(".any-data-table-cell-editing")).toContainText("Too young");
    await page.keyboard.press("Escape");
    await expect(table.locator(".any-data-table-cell-editing")).toHaveCount(0);
    await expect(table.locator('.any-data-table-row[data-row-index="0"] > td').nth(2)).toBeFocused();

    expect(await names(page)).toEqual([
      ["Ada Lovelace", "Ops", 36],
      ["Grace", "Ops", 45],
      ["Linus", "Core", 28],
      ["Ken", "Ops", 51],
    ]);
    expect(await page.evaluate(() => (window as any).log)).toEqual([
      'aOnEditInit name {}',
      'aOnEditComplete name {"name":"Ada Lovelace"}',
      "aOnEditInit name {}",
      "aOnEditComplete name {}",
      "aOnEditInit team {}",
      'aOnEditComplete team {"team":"Ops"}',
      "aOnEditInit age {}",
      "aOnEditCancel age {}",
    ]);
  });

  test("opens a dropdown editor above the table and saves the picked option", async ({ page }) => {
    const table = await mountPeople(page, `table.editMode = "cell";` + editColumns);
    await table.locator('.any-data-table-row[data-row-index="3"] > td').nth(1).click();
    const dropdown = table.locator(".any-data-table-cell-editing any-dropdown");
    await expect(dropdown.getByRole("combobox")).toBeFocused();
    await dropdown.click();
    await expect(dropdown.getByRole("combobox")).toHaveAttribute("aria-expanded", "true");
    const overlay = dropdown.locator("any-overlay");
    // In the top layer: the table's scroll container does not clip the options.
    await expect.poll(() => overlay.evaluate((el) => el.matches(":popover-open"))).toBe(true);
    const container = await table.locator(".any-data-table-container").boundingBox();
    const design = dropdown.locator(".any-listbox-item", { hasText: "Design" });
    await expect(design).toBeVisible();
    // Positioned (and done animating) below the table, outside its container.
    await expect
      .poll(async () => {
        const box = await design.boundingBox();
        return box.y + box.height;
      })
      .toBeGreaterThan(container.y + container.height);
    await design.click();
    await expect(table.locator(".any-data-table-cell-editing")).toHaveCount(0);
    expect((await names(page))[3]).toEqual(["Ken", "Design", 51]);
    await expect(table.locator('.any-data-table-row[data-row-index="3"] > td').nth(1)).toBeFocused();
  });

  test("edits a row with Save and Cancel, and a disabled table takes no input", async ({ page }) => {
    const table = await mountPeople(
      page,
      `table.editMode = "row"; table.selectionMode = "multiple";` +
        editColumns +
        ` table.columns = [...table.columns, { rowEditor: true }];`
    );
    await table.getByRole("button", { name: "Edit Grace" }).click();
    const name = table.locator(".any-data-table-row-editing .any-data-table-editor > any-input-text input");
    await expect(name).toBeFocused();
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace");
    await table.getByRole("button", { name: "Save Grace" }).click();
    // Required: the row stays open and says why.
    await expect(table.locator(".any-data-table-row-editing")).toContainText("Name is required");
    await expect(name).toBeFocused();
    await page.keyboard.type("Grace Hopper");
    await page.keyboard.press("Enter");
    await expect(table.locator(".any-data-table-row-editing")).toHaveCount(0);
    await expect(table.getByRole("button", { name: "Edit Grace Hopper" })).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(name).toBeFocused();
    await page.keyboard.type(" X");
    await page.keyboard.press("Escape");
    await expect(table.locator(".any-data-table-row-editing")).toHaveCount(0);
    expect((await names(page))[1]).toEqual(["Grace Hopper", "Ops", 45]);

    await page.evaluate(() => ((document.querySelector("any-data-table") as any).disabled = true));
    await table.getByRole("button", { name: "Edit Ada" }).click({ force: true });
    await table.locator(".any-data-table-row").first().click({ force: true });
    await table.locator(".any-data-table-row").first().press("Space");
    await expect(table.locator(".any-data-table-row-editing")).toHaveCount(0);
    expect(await page.evaluate(() => (document.querySelector("any-data-table") as any).selection)).toEqual([]);
  });
  const mountMany = async (page: any, extra: string) => {
    await page.setContent("<h1>Report</h1><any-data-table></any-data-table><p>Footer text</p>");
    await page.evaluate((extraProps: string) => {
      const table = document.querySelector("any-data-table") as any;
      (window as any).log = [];
      Object.assign(table, {
        columns: [
          { field: "id", header: "ID", sortable: true, align: "right" },
          { field: "name", header: "Name" },
        ],
        dataKey: "id",
        scrollViewportHeight: "300px",
        virtualScroll: true,
      });
      // eslint-disable-next-line no-new-func
      new Function("table", extraProps)(table);
    }, extra);
    await expect(page.locator("any-data-table")).toHaveClass(/hydrated/);
    return page.locator("any-data-table");
  };
  const people = (count: number) =>
    `Array.from({ length: ${count} }, (_, i) => ({ id: i + 1, name: "Person " + (i + 1) }))`;

  test("virtual scrolling renders the rows in view and reaches every row from the keyboard", async ({ page }) => {
    const table = await mountMany(page, `table.selectionMode = "multiple"; table.value = ${people(5000)};`);
    const rows = table.locator(".any-data-table-row");
    await expect(rows.first()).toContainText("Person 1");
    const rendered = await rows.count();
    expect(rendered).toBeGreaterThan(5);
    expect(rendered).toBeLessThan(40);
    const container = table.locator(".any-data-table-container");
    expect(await container.evaluate((el) => el.scrollHeight)).toBeGreaterThan(5000 * 20);

    // Scrolling renders the rows of the new position.
    await container.evaluate((el) => (el.scrollTop = el.scrollHeight));
    await expect(table.locator('.any-data-table-row[data-row-index="4999"]')).toBeVisible();
    expect(await rows.count()).toBeLessThan(40);

    // The keyboard reaches rows that are not rendered yet.
    await container.evaluate((el) => (el.scrollTop = 0));
    await table.locator('.any-data-table-row[data-row-index="1"]').click();
    await page.keyboard.press("End");
    const last = table.locator('.any-data-table-row[data-row-index="4999"]');
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport();
    await expect(last).toHaveAttribute("aria-rowindex", "5001");
    await page.keyboard.press("PageUp");
    const focused = await table.evaluate((el) =>
      Number(el.shadowRoot.activeElement?.getAttribute("data-row-index"))
    );
    expect(focused).toBeLessThan(4999);
    expect(focused).toBeGreaterThan(4980);
    await page.keyboard.press("Space");
    await page.keyboard.press("Home");
    await expect(table.locator('.any-data-table-row[data-row-index="0"]')).toBeFocused();
    expect(await table.evaluate((el: any) => el.selection.map((row: any) => row.id))).toEqual([2, focused + 1]);
  });

  test("lazy virtual scrolling requests one block at a time and keeps the loaded ones", async ({ page }) => {
    const table = await mountMany(
      page,
      `table.lazy = true; table.rows = 50; table.totalRecords = 2000;
      table.addEventListener("aOnLazyLoad", (e) => {
        const { first, rows } = e.detail;
        window.log.push(first);
        setTimeout(() => {
          table.value = Array.from({ length: rows }, (_, i) => ({ id: first + i + 1, name: "Server " + (first + i + 1) }));
        }, 200);
      });`
    );
    await expect(table.locator(".any-data-table-row").first()).toContainText("Server 1");
    const container = table.locator(".any-data-table-container");
    await container.evaluate((el) => (el.scrollTop = el.scrollHeight / 2));
    // Skeleton rows stand in until the block arrives.
    await expect(table.locator(".any-data-table-row-placeholder").first()).toBeAttached();
    await expect(table.locator(".any-data-table-row-placeholder")).toHaveCount(0);
    await expect(table.locator(".any-data-table-row").first()).toContainText("Server 9");
    const requests = await page.evaluate(() => (window as any).log);
    expect(requests[0]).toBe(0);
    expect(requests.length).toBeLessThanOrEqual(3);
    // Scrolling back needs no new request.
    await container.evaluate((el) => (el.scrollTop = 0));
    await expect(table.locator(".any-data-table-row").first()).toContainText("Server 1");
    expect(await page.evaluate(() => (window as any).log)).toEqual(requests);
  });

  test("printing while the paginator loads still prints every row", async ({ page }) => {
    await page.setContent("<any-data-table></any-data-table>");
    await expect(page.locator("any-data-table")).toHaveClass(/hydrated/);
    await page.evaluate((rows: string) => {
      const table = document.querySelector("any-data-table") as any;
      window.print = () => {
        (window as any).printed = table.shadowRoot.querySelectorAll(".any-data-table-row").length;
      };
      // the render that adds the paginator ends once it has loaded: print() right before that end
      const observer = new MutationObserver(() => {
        if (!table.shadowRoot.querySelector("any-paginator.hydrated")) return;
        observer.disconnect();
        table.print();
      });
      observer.observe(table.shadowRoot, { attributes: true, subtree: true, attributeFilter: ["class"] });
      Object.assign(table, {
        columns: [{ field: "id", header: "ID" }],
        paginator: true,
        rows: 2,
        value: new Function(`return ${rows}`)(),
      });
    }, people(5));
    await expect.poll(() => page.evaluate(() => (window as any).printed)).toBe(5);
  });

  test("exports CSV and prints the table on its own", async ({ page }) => {
    const table = await mountMany(
      page,
      `table.virtualScroll = false; table.paginator = true; table.rows = 2; table.exportFilename = "people";
      table.value = ${people(5)}; table.sortField = "id"; table.sortOrder = -1;`
    );
    await expect(table.locator(".any-data-table-row")).toHaveCount(2);
    // Keep the saved file's content (reading the download needs a writable temp folder).
    await page.evaluate(() => {
      const create = URL.createObjectURL;
      URL.createObjectURL = (blob: Blob) => {
        // ignoreBOM keeps the byte order mark in the text.
        (window as any).saved = blob
          .arrayBuffer()
          .then((bytes) => new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes));
        return create.call(URL, blob);
      };
    });
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      table.evaluate((el: any) => el.exportCSV()),
    ]);
    expect(download.suggestedFilename()).toBe("people.csv");
    const text = await page.evaluate(() => (window as any).saved);
    expect(text).toBe(
      "\ufeffID,Name\r\n5,Person 5\r\n4,Person 4\r\n3,Person 3\r\n2,Person 2\r\n1,Person 1"
    );

    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => {
      window.print = () => {
        const host = document.querySelector("any-data-table") as any;
        (window as any).printed = {
          rows: host.shadowRoot.querySelectorAll(".any-data-table-row").length,
          heading: getComputedStyle(document.querySelector("h1")).display,
          footer: getComputedStyle(document.querySelector("p")).display,
          paginator: !!host.shadowRoot.querySelector(".any-data-table-paginator"),
        };
      };
    });
    await table.evaluate((el: any) => el.print());
    expect(await page.evaluate(() => (window as any).printed)).toEqual({
      rows: 5,
      heading: "none",
      footer: "none",
      paginator: false,
    });
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await page.emulateMedia({ media: "screen" });
    await expect(table.locator(".any-data-table-row")).toHaveCount(2);
    await expect(page.locator("h1")).toBeVisible();
  });
});
