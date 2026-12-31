import { describe, it, expect } from "vitest";
// @ts-ignore: browser-ready showcase module without type declarations
import * as deprecated from "../../../../../app/data/deprecated-api.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as migration from "../../../../../app/data/migration.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as guide from "../../../../../app/migration-guide.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as changes from "../../../../../app/data/changes.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as view from "../../../../../app/page-changes.js";

// The "Migrating to 1.0" guide (#384): its tables render every rename of the sets of
// deprecated-api.js (#419), so a rename added there shows in the guide without touching it
// (deprecation-sets.spec.ts adds a 1.x set).

const { events: DEPRECATED_EVENTS, members: DEPRECATED_MEMBERS, parts: DEPRECATED_PARTS } = (deprecated as any).guideSet();
const { EVENT_SYNTAX, RENAME_KINDS, RENAME_NOTES, migrationRenames } = migration as any;
const { componentName, formatName, frameworkTableHtml, migrationTableHtml, renderMigrationTables } = guide as any;
const { DEPRECATION_CHANGES } = changes as any;
const { pageChangesHtml, releaseApiChangesHtml } = view as any;

const count = (names: Record<string, Record<string, string>>) =>
  Object.values(names).reduce((sum, renames) => sum + Object.keys(renames).length, 0);

const table = (html: string) => {
  const host = document.createElement("div");
  host.innerHTML = html;
  return host;
};

describe("migration guide", () => {
  it("lists every deprecated name of every kind", () => {
    const lists = { events: DEPRECATED_EVENTS, parts: DEPRECATED_PARTS, members: DEPRECATED_MEMBERS };
    expect(RENAME_KINDS.map((kind: any) => kind.id)).toEqual(["events", "parts", "members"]);
    for (const [kind, names] of Object.entries(lists)) {
      const rows = table(migrationTableHtml(kind)).querySelectorAll("tbody tr");
      expect(rows).toHaveLength(count(names as any));
      for (const [component, renames] of Object.entries(names as Record<string, Record<string, string>>)) {
        for (const from of Object.keys(renames)) {
          expect(table(migrationTableHtml(kind)).querySelector(`[data-rename="${component}.${from}"]`)).not.toBeNull();
        }
      }
    }
  });

  it("names the component once per group and links to its page", () => {
    const html = table(migrationTableHtml("events"));
    const header = html.querySelector('tbody th[scope="rowgroup"]') as HTMLElement;
    expect(header.textContent!.trim()).toBe("ConfirmDialog");
    expect(header.getAttribute("rowspan")).toBe("2");
    expect(header.querySelector("a")!.getAttribute("href")).toMatch(/confirm-dialog$/);
    expect(html.querySelectorAll('tbody th[scope="rowgroup"]')).toHaveLength(Object.keys(DEPRECATED_EVENTS).length);
    expect(html.querySelector("caption")!.textContent).toContain(`${count(DEPRECATED_EVENTS)} renames in 5 components`);
    // a folder whose route differs from its name
    expect(componentName("input-textarea")).toBe("InputTextarea");
  });

  it("writes the names as each framework does", () => {
    const names = (syntax: string) => formatName("events", "aOnRowClick", syntax);
    expect(EVENT_SYNTAX.map((entry: any) => names(entry.id))).toEqual([
      "aOnRowClick",
      "onAOnRowClick",
      "@a-on-row-click",
      "(aOnRowClick)",
      "onAOnRowClick",
    ]);
    expect(formatName("parts", "any-button")).toBe("::part(any-button)");
    expect(formatName("members", "getButtonRef")).toBe("getButtonRef()");
    expect(formatName("members", "isOpened")).toBe("isOpened");
    const frameworks = table(frameworkTableHtml());
    expect(frameworks.querySelector('[data-syntax="html"]')!.textContent).toContain('addEventListener("aOnRowClick", …)');
    expect(frameworks.querySelector('[data-syntax="vue"]')!.textContent).toContain("@row-click");
  });

  it("shows the notes next to their renames", () => {
    const rows = migrationRenames("members");
    const noted = rows.filter((row: any) => row.note);
    expect(noted.map((row: any) => `${row.component}.${row.from}`).sort()).toEqual(Object.keys(RENAME_NOTES.members).sort());
    const cell = table(migrationTableHtml("parts")).querySelector('[data-rename="checkbox.any-checkbox-box"] td:last-child');
    expect(cell!.querySelector("code")!.textContent).toBe("any-checkbox-box");
  });

  it("re-renders the events table in the chosen syntax only", () => {
    const root = table(
      '<div data-migration-table="events"></div><div data-migration-table="parts"></div><div data-migration-frameworks></div>'
    );
    renderMigrationTables(root, "angular");
    expect(root.querySelector('[data-rename="slider.slideEnd"]')!.textContent).toContain("(aOnSlideEnd)");
    expect(root.querySelector('[data-rename="button.any-button"]')!.textContent).toContain("::part(root)");
    expect(root.querySelectorAll("[data-migration-frameworks] tbody tr")).toHaveLength(EVENT_SYNTAX.length);
  });

  it("is linked from the deprecations of a page and from the release notes", () => {
    expect(new Set(DEPRECATION_CHANGES.map((change: any) => change.anchor))).toEqual(new Set(["events", "parts", "members"]));
    const page = table(pageChangesHtml("/data-table", "0.13.0"));
    expect(page.querySelector(".page-changes__guide")!.getAttribute("href")).toMatch(/migration#events$/);
    const notes = table(releaseApiChangesHtml("0.13.0", "0.13.0"));
    expect(notes.querySelector('.rn-api__intro a')!.getAttribute("href")).toMatch(/migration$/);
  });
});
