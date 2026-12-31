import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const file = (key: string, name: string, size: number) => ({ key, data: { name, size } });

const FILES = [
  {
    key: "src",
    data: { name: "src", size: 16 },
    children: [file("main", "main.ts", 2), file("router", "router.ts", 5), file("styles", "styles.css", 9)],
  },
  { key: "docs", data: { name: "docs", size: 34 }, children: [file("guide", "guide.md", 13), file("api", "api.md", 21)] },
  file("readme", "README.md", 4),
];

const COLUMNS = [
  { field: "name", header: "Name" },
  { field: "size", header: "Size" },
];

const setup = async (page: Page, props: Record<string, unknown> = {}, before = "") => {
  await page.setContent(`${before}<any-tree-table id="table"></any-tree-table><button id="after">After</button>`);
  await page.evaluate(
    ({ files, columns, props }) => {
      const table = document.querySelector("#table") as any;
      (window as any).events = [];
      for (const name of ["aOnNodeToggle", "selectedKeysChange", "sortChange", "filterChange"]) {
        table.addEventListener(name, (event: CustomEvent) => {
          const detail = event.detail;
          (window as any).events.push(
            name === "aOnNodeToggle"
              ? `toggle:${detail.node.key}:${detail.expanded}`
              : name === "selectedKeysChange"
                ? `select:${[...detail.keys].sort().join(",")}`
                : name === "sortChange"
                  ? `sort:${detail.field}:${detail.order}`
                  : `filter:${detail.filteredCount}`
          );
        });
      }
      Object.assign(table, { value: files, columns, ...props });
    },
    { files: FILES, columns: COLUMNS, props }
  );
  await expect(page.locator("#table")).toHaveClass(/hydrated/);
  await expect(page.locator("#table .any-tree-table-row").first()).toBeVisible();
};

const row = (page: Page, key: string) => page.locator(`#table .any-tree-table-row[data-key="${key}"]`);
const names = (page: Page) =>
  page.locator("#table .any-tree-table-row").evaluateAll((rows) =>
    rows.map((item) => item.querySelector(".any-tree-table-cell .any-tree-table-cell-content:last-child")?.textContent)
  );
const events = (page: Page) => page.evaluate(() => (window as any).events as string[]);

test.describe("any-tree-table", () => {
  test("expands and collapses rows with the mouse", async ({ page }) => {
    await setup(page);
    await expect(page.locator("#table table")).toHaveAttribute("role", "treegrid");
    await row(page, "src").locator(".any-tree-table-toggler").click();
    await expect.poll(() => names(page)).toEqual(["src", "main.ts", "router.ts", "styles.css", "docs", "README.md"]);
    await expect(row(page, "src")).toHaveAttribute("aria-expanded", "true");
    await expect(row(page, "main")).toHaveAttribute("aria-level", "2");
    await row(page, "src").locator(".any-tree-table-toggler").click();
    await expect.poll(() => names(page)).toEqual(["src", "docs", "README.md"]);
    expect(await events(page)).toEqual(["toggle:src:true", "toggle:src:false"]);
  });

  test("the treegrid keyboard moves, expands, collapses and selects", async ({ page }) => {
    await setup(page, { selectionMode: "single" }, '<button id="before">Before</button>');
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(row(page, "src")).toBeFocused();

    await page.keyboard.press("ArrowRight");
    await expect(row(page, "src")).toHaveAttribute("aria-expanded", "true");
    await expect(row(page, "src")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(row(page, "main")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "router")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(row(page, "router")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowLeft");
    await expect(row(page, "src")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(row(page, "src")).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("End");
    await expect(row(page, "readme")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(row(page, "readme")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(row(page, "src")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(row(page, "src")).toHaveAttribute("aria-expanded", "true");

    // one tab stop: Tab leaves the table from the focused row
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(row(page, "src")).toBeFocused();
    expect(await events(page)).toEqual([
      "toggle:src:true",
      "select:router",
      "toggle:src:false",
      "select:readme",
      "toggle:src:true",
    ]);
  });

  test("sorting orders the siblings and the filter row keeps the ancestors of a match", async ({ page }) => {
    await setup(page, {
      expandedKeys: ["src", "docs"],
      columns: [
        { field: "name", header: "Name", sortable: true, filter: true },
        { field: "size", header: "Size", sortable: true },
      ],
    });
    const sizeHeader = page.locator("#table .any-tree-table-sort").nth(1);
    await sizeHeader.click();
    await expect.poll(() => names(page)).toEqual([
      "README.md",
      "src",
      "main.ts",
      "router.ts",
      "styles.css",
      "docs",
      "guide.md",
      "api.md",
    ]);
    await sizeHeader.click();
    await expect(page.locator("#table th").nth(1)).toHaveAttribute("aria-sort", "descending");
    await expect.poll(async () => (await names(page))[0]).toBe("docs");

    await page.evaluate(() => ((document.querySelector("#table") as any).expandedKeys = []));
    await page.locator("#table .any-tree-table-filter input").fill("guide");
    await expect.poll(() => names(page)).toEqual(["docs", "guide.md"]);
    await expect(row(page, "docs")).toHaveAttribute("aria-expanded", "true");
    expect(await events(page)).toEqual(["sort:size:1", "sort:size:-1", "filter:1"]);

    await page.locator("#table .any-tree-table-filter input").fill("nothing");
    await expect(page.locator("#table .any-tree-table-empty")).toHaveText("No matching records found.");
  });

  test("checkbox selection checks the children and shows the partial state", async ({ page }) => {
    await setup(page, { selectionMode: "checkbox", expandedKeys: ["src"] });
    const parent = row(page, "src").locator("any-checkbox");
    await row(page, "main").locator("any-checkbox .any-checkbox-box").click();
    await expect.poll(() => parent.evaluate((element: any) => element.indeterminate)).toBe(true);
    await expect(row(page, "main")).toHaveAttribute("aria-selected", "true");

    await parent.locator(".any-checkbox-box").click();
    await expect.poll(() => parent.evaluate((element: any) => element.checked)).toBe(true);
    await expect(row(page, "styles")).toHaveAttribute("aria-selected", "true");

    await row(page, "router").click();
    await expect.poll(() => parent.evaluate((element: any) => element.indeterminate)).toBe(true);
    expect(await events(page)).toEqual(["select:main", "select:main,router,src,styles", "select:main,styles"]);
  });

  test("a lazy row shows a spinner until its children arrive", async ({ page }) => {
    await setup(page, {
      value: [{ key: "remote", data: { name: "remote", size: null }, leaf: false }, file("notes", "notes.txt", 1)],
    });
    await page.evaluate(() => {
      const table = document.querySelector("#table") as any;
      (window as any).resolve = () => {
        table.value = [
          { ...table.value[0], children: [{ key: "photo", data: { name: "photo.jpg", size: 900 } }] },
          table.value[1],
        ];
      };
    });
    await row(page, "remote").locator(".any-tree-table-toggler").click();
    await expect(row(page, "remote")).toHaveAttribute("aria-busy", "true");
    await expect(row(page, "remote").locator(".any-tree-table-spinner")).toBeVisible();
    await page.evaluate(() => (window as any).resolve());
    await expect(row(page, "photo")).toBeVisible();
    await expect(row(page, "remote")).not.toHaveAttribute("aria-busy", "true");
    expect(await events(page)).toEqual(["toggle:remote:true"]);
  });

  test("a control in a custom cell keeps its click", async ({ page }) => {
    await setup(page, { selectionMode: "single" });
    await page.evaluate(() => {
      const table = document.querySelector("#table") as any;
      table.columns = [
        table.columns[0],
        {
          field: "size",
          header: "Size",
          body: (data: any) => {
            const button = document.createElement("any-button");
            button.setAttribute("label", `${data.size} KB`);
            button.addEventListener("aOnClick", () => (window as any).events.push(`size:${data.size}`));
            return button;
          },
        },
      ];
    });
    await row(page, "readme").locator("any-button button").click();
    expect(await events(page)).toEqual(["size:4"]);
    await row(page, "readme").locator(".any-tree-table-cell").first().click();
    expect(await events(page)).toEqual(["size:4", "select:readme"]);
  });

  test("a disabled table blocks the mouse, the keyboard, sorting, filtering and the methods", async ({ page }) => {
    await setup(
      page,
      {
        disabled: true,
        selectionMode: "checkbox",
        columns: [
          { field: "name", header: "Name", sortable: true, filter: true },
          { field: "size", header: "Size" },
        ],
      },
      '<button id="before">Before</button>'
    );
    await row(page, "src").locator(".any-tree-table-toggler").click({ force: true });
    await row(page, "readme").click({ force: true });
    await row(page, "readme").locator("any-checkbox .any-checkbox-box").dispatchEvent("click");
    await page.locator("#table .any-tree-table-sort").click({ force: true });
    await expect(page.locator("#table .any-tree-table-filter input")).toBeDisabled();
    expect(await row(page, "src").getAttribute("tabindex")).toBeNull();
    await page.evaluate(() => (document.querySelector("#table") as any).expandAll());
    await expect.poll(() => names(page)).toEqual(["src", "docs", "README.md"]);
    expect(await events(page)).toEqual([]);
    await expect(page.locator("#table table")).toHaveAttribute("aria-disabled", "true");
  });

  test("empty and loading states", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => Object.assign(document.querySelector("#table") as any, { value: [], loading: true }));
    await expect(page.locator("#table .any-tree-table-loading")).toBeVisible();
    await expect(page.locator("#table table")).toHaveAttribute("aria-busy", "true");
    await page.evaluate(() => ((document.querySelector("#table") as any).loading = false));
    await expect(page.locator("#table .any-tree-table-empty")).toHaveText("No records found.");
    await expect(page.locator("#table .any-tree-table-loading")).toHaveCount(0);
  });

  test("a narrow viewport scrolls the table, not the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, {
      expandedKeys: ["src"],
      columns: [
        { field: "name", header: "Name" },
        { field: "size", header: "Size in kilobytes on the disk" },
        { field: "name", header: "Another long column header" },
      ],
    });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });
});
