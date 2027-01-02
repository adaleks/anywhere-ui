import { describe, it, expect } from "vitest";
// @ts-ignore: browser-ready showcase module without type declarations
import * as changes from "../../../../../app/data/changes.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as deprecated from "../../../../../app/data/deprecated-api.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as view from "../../../../../app/page-changes.js";

// The "what changed" badges and lists (#407): they follow the released version on their
// own, so these cases are the ones every release goes through.

const { ALL_CHANGES, DEPRECATION_CHANGES, REMOVAL_CHANGES, badgeFor, changesFor, componentRoute, isUpcoming, visibleChanges } =
  changes as any;
const { badgeHtml, decorateSidebar, pageChangesHtml, releaseApiChangesHtml } = view as any;

const entry = (path: string, version: string, type: string) => ({ path, version, type, text: `${type} ${version}`, issue: 1 });
const sample = [
  entry("/a", "0.12.0", "new"),
  entry("/a", "0.13.0", "updated"),
  entry("/b", "0.13.0", "updated"),
  entry("/b", "0.13.0", "deprecated"),
  entry("/c", "1.0.0", "breaking"),
];

describe("page changes", () => {
  it("shows the release line of the released version and newer ones", () => {
    const versions = (released: string) => visibleChanges(released, sample).map((change: any) => change.version);
    expect(versions("0.12.0")).toEqual(["0.12.0", "0.13.0", "0.13.0", "0.13.0", "1.0.0"]);
    // a patch release keeps the badges of its line
    expect(versions("0.13.2")).toEqual(["0.13.0", "0.13.0", "0.13.0", "1.0.0"]);
    // one release later they are gone
    expect(versions("1.0.0")).toEqual(["1.0.0"]);
    // outside the showcase (no footer version) everything
    expect(visibleChanges("", sample)).toHaveLength(sample.length);
  });

  it("marks the versions after the released one as upcoming", () => {
    expect(isUpcoming("0.13.0", "0.12.0")).toBe(true);
    expect(isUpcoming("0.13.0", "0.13.0")).toBe(false);
    expect(isUpcoming("0.13.0", "0.13.1")).toBe(false);
    expect(isUpcoming("0.13.0", "")).toBe(false);
  });

  it("gives a page one badge: breaking, new, then updated; deprecations none", () => {
    expect(badgeFor("/a", "0.12.0", sample)).toEqual({ type: "new", label: "New", version: "0.12.0", upcoming: false });
    expect(badgeFor("/a", "0.13.0", sample)).toEqual({ type: "updated", label: "Updated", version: "0.13.0", upcoming: false });
    expect(badgeFor("/b", "0.12.0", sample)).toMatchObject({ type: "updated", upcoming: true });
    expect(badgeFor("/e", "0.12.0", [entry("/e", "0.13.0", "deprecated")])).toBeNull();
    expect(badgeFor("/c", "0.13.0", sample)).toMatchObject({ type: "breaking", version: "1.0.0", upcoming: true });
    expect(badgeFor("/d", "0.13.0", sample)).toBeNull();
    // newest version first, deprecations last
    expect(changesFor("/a", "0.12.0", sample).map((change: any) => change.version)).toEqual(["0.13.0", "0.12.0"]);
    expect(changesFor("/b", "0.12.0", sample).map((change: any) => change.type)).toEqual(["updated", "deprecated"]);
  });

  it("lists every deprecated name on its component page", () => {
    const listed = new Set(
      DEPRECATION_CHANGES.flatMap((change: any) => change.names.map((name: any) => `${change.path} ${name.from}>${name.to}`))
    );
    const set = deprecated.guideSet();
    for (const names of [set.events, set.parts, set.members]) {
      for (const [component, renames] of Object.entries(names as Record<string, Record<string, string>>)) {
        for (const [from, to] of Object.entries(renames)) {
          expect(listed.has(`${componentRoute(component)} ${from}>${to}`), `${component} ${from}`).toBe(true);
        }
      }
    }
    expect(componentRoute("input-textarea")).toBe("/textarea");
    expect(DEPRECATION_CHANGES.every((change: any) => change.version === set.deprecatedIn)).toBe(true);
  });

  it("lists the removal of every renamed name in 1.0.0 as a breaking change (#386)", () => {
    expect(REMOVAL_CHANGES).toHaveLength(DEPRECATION_CHANGES.length);
    for (const [index, removal] of REMOVAL_CHANGES.entries()) {
      const deprecation = DEPRECATION_CHANGES[index];
      expect(removal).toMatchObject({
        path: deprecation.path,
        kind: deprecation.kind,
        anchor: deprecation.anchor,
        names: deprecation.names,
        type: "breaking",
        version: deprecated.guideSet().removedIn,
        issue: deprecated.guideSet().removalIssue,
      });
    }
    expect(REMOVAL_CHANGES.find((change: any) => change.path === "/input-switch").text).toBe(
      "The old name of a prop or method was removed: use the new one (`npx @anywhere-ui/migrate` renames it)."
    );
  });

  it("puts the badge in the sidebar link and keeps its name for the filter", () => {
    document.body.innerHTML = `
      <nav>
        <a href="/password" class="nav__link" data-link>Password</a>
        <a href="/input-text" class="nav__link" data-link>InputText</a>
        <a href="/data-table" class="nav__link" data-link>DataTable</a>
        <a href="/tag" class="nav__link" data-link>Tag</a>
      </nav>`;
    decorateSidebar(document, "0.12.0");
    decorateSidebar(document, "0.12.0"); // a second boot adds nothing
    const [password, input, table, tag] = Array.from(document.querySelectorAll<HTMLElement>(".nav__link"));
    expect(password.querySelectorAll(".change-badge")).toHaveLength(1);
    expect(password.querySelector(".change-badge--new")?.textContent).toBe("New (new in 0.13.0, upcoming)");
    expect(password.querySelector("[aria-hidden]")?.textContent).toBe("New");
    expect(password.dataset.label).toBe("Password");
    // updated, deprecated and removed in 1.0.0: the removal is breaking and wins
    expect(input.querySelector(".change-badge--breaking")).not.toBeNull();
    expect(table.querySelector(".change-badge--breaking")?.textContent).toBe("Breaking (breaking in 1.0.0, upcoming)");
    expect(tag.querySelector(".change-badge")).toBeNull();
    expect(tag.classList.contains("nav__link--badged")).toBe(false);
    // once 1.0.0 is released the 0.13.0 badges are gone and the removals are current
    document.querySelectorAll(".change-badge").forEach((badge) => badge.remove());
    decorateSidebar(document, "1.0.0");
    // (a page may have a badge of a newer release by now)
    const badgeVersions = () => Array.from(document.querySelectorAll<HTMLElement>(".change-badge")).map((badge) => badge.title);
    expect(badgeVersions().filter((title) => title.includes("0.13.0"))).toEqual([]);
    expect(table.querySelector(".change-badge--breaking")?.textContent).toBe("Breaking (breaking in 1.0.0)");
    // one release later they are gone too
    document.querySelectorAll(".change-badge").forEach((badge) => badge.remove());
    decorateSidebar(document, "1.1.0");
    expect(badgeVersions().filter((title) => /0\.13\.0|1\.0\.0/.test(title))).toEqual([]);
  });

  it("lists the changes of a page under its header", () => {
    const upcoming = pageChangesHtml("/input-text", "0.12.0");
    expect(upcoming).toContain("Coming in 0.13.0");
    expect(upcoming).toContain("Upcoming");
    expect(upcoming).toContain("<code>input</code>");
    expect(upcoming).toContain("<code>getInputRef</code> <span aria-label=\"becomes\">→</span> <code>getNativeElement</code>");
    expect(upcoming).toContain('href="https://github.com/adaleks/anywhere-ui/issues/340"');
    expect(upcoming).toContain("A CSS part was renamed. The old name keeps working until 1.0.0; use the new one.");
    expect(upcoming).toContain("Coming in 1.0.0");
    expect(pageChangesHtml("/data-table", "0.12.0")).toContain("<summary>The 13 renames</summary>");
    expect(pageChangesHtml("/input-text", "0.13.0")).toContain("What's changed in 0.13.0");
    const removed = pageChangesHtml("/input-text", "1.0.0");
    expect(removed).toContain("What's changed in 1.0.0");
    expect(removed).not.toContain("0.13.0");
    expect(removed).toContain("The old name of a CSS part was removed");
    // the removal links to the migration guide like the deprecation did
    expect(removed).toContain('href="/migration#parts"');
    expect(pageChangesHtml("/input-text", "1.1.0")).not.toMatch(/in (0\.13\.0|1\.0\.0)/);
    expect(pageChangesHtml("/tag", "0.12.0")).toBe("");
  });

  it("lists the deprecations of a release in the release notes", () => {
    const next = releaseApiChangesHtml(null, "0.12.0");
    expect(next).toContain("Deprecations and breaking changes");
    expect(next).toContain(">DataTable</a>");
    expect(next).toContain("Events:</span> <code>columnReorder</code> → <code>aOnColumnReorder</code>");
    expect(next).toContain("<code>rowClick</code> → <code>aOnRowClick</code>");
    expect(releaseApiChangesHtml("0.13.0", "0.13.0")).toContain(">DataTable</a>");
    expect(releaseApiChangesHtml("0.12.0", "0.12.0")).toBe("");
    // 1.0.0 removes them: breaking, with the renames and the codemod
    const removals = releaseApiChangesHtml("1.0.0", "1.0.0");
    expect(removals).toContain("change-badge--breaking");
    expect(removals).toContain("<code>rowClick</code> → <code>aOnRowClick</code>");
    expect(removals).toContain("These names are gone");
    expect(removals).not.toContain("keep working");
    expect(releaseApiChangesHtml(null, "0.13.0")).toContain("change-badge--breaking");
    expect(releaseApiChangesHtml(null, "1.0.0")).toBe("");
  });

  it("escapes the badge text", () => {
    expect(badgeHtml({ type: "new", label: "<b>", version: "1.0.0", upcoming: false })).not.toContain("<b>");
    expect(ALL_CHANGES.length).toBeGreaterThan(DEPRECATION_CHANGES.length);
  });
});
