import { describe, it, expect } from "vitest";
// @ts-ignore: browser-ready showcase module without type declarations
import * as deprecated from "../../../../../app/data/deprecated-api.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as changes from "../../../../../app/data/changes.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as migration from "../../../../../app/data/migration.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as guide from "../../../../../app/migration-guide.js";
// @ts-ignore: browser-ready showcase module without type declarations
import * as view from "../../../../../app/page-changes.js";
// @ts-ignore: the audits' module, plain JavaScript
import * as audit from "../../../../../../../../scripts/deprecated-api.mjs";
// @ts-ignore: the codemod, plain JavaScript
import * as codemod from "../../../../../../../migrate/src/index.js";
import docs from "../../../../../doc/docs.json";

// Deprecations after 1.0 (#419): a minor deprecates a name in a set of deprecated-api.js and the
// next major removes it. A test set (only here, never in the data) goes through every place
// that reads the sets: the audit, the migration guide, the page changes and release notes, and
// the codemod. Then a simulated 2.0.0 removes it.

const { DEPRECATION_SETS, setProblems } = deprecated as any;
const { deprecationChanges, removalChanges, badgeFor } = changes as any;
const { codemodReleases } = migration as any;
const { laterDeprecationsHtml } = guide as any;
const { pageChangesHtml, releaseApiChangesHtml } = view as any;
const { deprecationProblems } = audit as any;
const { compileRules, migrateSource } = codemod as any;

/** 1.2.0 renames InputText's `helpText` prop and Slider's `aOnSlideStop` event. */
const TEST_SET = {
  deprecatedIn: "1.2.0",
  removedIn: "2.0.0",
  issues: { events: 9001, members: 9002 },
  events: { slider: { aOnSlideStop: "aOnSlideEnd" } },
  members: { "input-text": { helpText: "helperText" } },
};
const REMOVED_SET = { ...TEST_SET, removalIssue: 9003 };
const sets = [...DEPRECATION_SETS, TEST_SET];

/** docs.json's components as the audit reads them, with the old names 1.2.0 keeps next to the new ones. */
const components = (withOldNames = true, deprecation = "Use `helperText` instead.") =>
  (docs as any).components
    .filter((component: any) => component.tag.startsWith("any-"))
    .map((component: any) => {
      const name = component.tag.slice(4);
      if (!withOldNames) return { ...component, name };
      if (name === "input-text") return { ...component, name, props: [...component.props, { name: "helpText", deprecation }] };
      if (name === "slider") {
        return { ...component, name, events: [...component.events, { event: "aOnSlideStop", deprecation: "Listen to aOnSlideEnd." }] };
      }
      return { ...component, name };
    });

const html = (markup: string) => {
  const host = document.createElement("div");
  host.innerHTML = markup;
  return host;
};

describe("deprecation sets", () => {
  it("passes the audit while 1.x keeps the old names marked @deprecated", () => {
    expect(setProblems(sets, "1.1.0")).toEqual([]);
    expect(deprecationProblems(components(), sets, "1.2.0")).toEqual([]);
    // the 1.0 data alone has no deprecated name
    expect(deprecationProblems(components(false), DEPRECATION_SETS, "1.0.1")).toEqual([]);

    const messages = (list: any[]) => list.map((problem) => `${problem.where}: ${problem.message}`);
    // a @deprecated name no set lists
    expect(messages(deprecationProblems(components(), DEPRECATION_SETS, "1.2.0"))).toEqual(
      expect.arrayContaining([expect.stringMatching(/^input-text\.helpText: @deprecated, but no deprecation set lists it/)])
    );
    // a listed name that is gone before its major, or not marked
    expect(messages(deprecationProblems(components(false), sets, "1.2.0"))).toEqual(
      expect.arrayContaining([
        "input-text.helpText: deprecated in 1.2.0, so it keeps working until 2.0.0: keep it next to helperText",
        "slider.aOnSlideStop: deprecated in 1.2.0, so it keeps working until 2.0.0: keep it next to aOnSlideEnd",
      ])
    );
    expect(messages(deprecationProblems(components(true, "Old name."), sets, "1.2.0"))).toEqual([
      "input-text.helpText: the @deprecated text must name the replacement, helperText",
    ]);
    // a set must be a minor's, removed by the next major, with its issues
    expect(setProblems([{ ...TEST_SET, removedIn: "3.0.0" }])).toEqual([
      "deprecated-api.js 1.2.0: removedIn must be the next major, 2.0.0",
    ]);
    expect(setProblems([{ ...TEST_SET, deprecatedIn: "2.0.0", removedIn: "3.0.0" }])).toEqual([
      "deprecated-api.js 2.0.0: a major release removes names; deprecate them in a minor",
    ]);
    expect(setProblems([{ ...TEST_SET, issues: { events: 9001 } }])).toEqual([
      "deprecated-api.js 1.2.0: issues.members must name the issue that renamed them",
    ]);
    expect(setProblems([TEST_SET, { ...TEST_SET, deprecatedIn: "1.3.0" }])).toEqual([
      "deprecated-api.js 1.3.0 events slider: aOnSlideStop is renamed in 1.2.0 already",
      "deprecated-api.js 1.3.0 members input-text: helpText is renamed in 1.2.0 already",
    ]);
  });

  it("shows up in the migration guide under Deprecated since 1.0", () => {
    expect(html(laterDeprecationsHtml("html", DEPRECATION_SETS)).textContent).toContain("Nothing is deprecated since 1.0.0");
    const section = html(laterDeprecationsHtml("react", sets));
    expect(section.querySelector("h3")!.textContent).toBe("Deprecated in 1.2.0, to be removed in 2.0.0");
    expect(section.textContent).toContain("keep working, next to the new ones, until 2.0.0");
    // one table per kind it renames, under the anchor the page changes link to
    expect([...section.querySelectorAll("h4")].map((heading) => heading.id)).toEqual(["events-1-2-0", "members-1-2-0"]);
    expect(section.querySelector('[data-rename="slider.aOnSlideStop"]')!.textContent).toContain("onAOnSlideStop");
    expect(section.querySelector('[data-rename="input-text.helpText"]')!.textContent).toContain("helperText");
    expect(section.querySelector("thead")!.textContent).toContain("Deprecated in 1.2.0");
    expect(section.querySelector("caption a")!.getAttribute("href")).toMatch(/issues\/9001$/);
  });

  it("shows up on the component page and in the release notes, without a badge", () => {
    // without the release's real changes, whose badges are not this set's
    const released = changes.ALL_CHANGES.filter((change: any) => change.version !== "1.2.0");
    const list = [...released, ...deprecationChanges([TEST_SET]), ...removalChanges([TEST_SET])];
    // nothing breaks before the major
    expect(removalChanges([TEST_SET])).toEqual([]);
    expect(deprecationChanges([TEST_SET])).toEqual([
      expect.objectContaining({ path: "/slider", version: "1.2.0", type: "deprecated", issue: 9001, anchor: "events-1-2-0" }),
      expect.objectContaining({
        path: "/input-text",
        version: "1.2.0",
        type: "deprecated",
        issue: 9002,
        anchor: "members-1-2-0",
        text: "A prop or method was renamed. The old name keeps working until 2.0.0; use the new one.",
        names: [{ from: "helpText", to: "helperText" }],
      }),
    ]);
    expect(badgeFor("/input-text", "1.1.0", list)).toBeNull();
    const page = html(pageChangesHtml("/input-text", "1.1.0", list));
    expect(page.textContent).toContain("Coming in 1.2.0");
    expect(page.querySelector(".page-changes__guide")!.getAttribute("href")).toMatch(/migration#members-1-2-0$/);
    const notes = releaseApiChangesHtml("1.2.0", "1.2.0", list);
    expect(notes).toContain("<code>helpText</code> → <code>helperText</code>");
    expect(notes).toContain("keep working");
  });

  it("is rewritten by the codemod", () => {
    const releases = codemodReleases(sets);
    expect(releases.map((release: any) => release.version)).toEqual(["0.13.0", "1.2.0"]);
    // the published rules keep their shape; a later set points its reports to its own tables
    expect(releases[0].anchors).toBeUndefined();
    expect(releases[1]).toMatchObject({
      events: TEST_SET.events,
      members: TEST_SET.members,
      parts: {},
      methods: [],
      anchors: { events: "events-1-2-0", parts: "parts-1-2-0", members: "members-1-2-0" },
    });
    const rules = compileRules(releases);
    const source = `<any-input-text help-text="Required"></any-input-text>
<any-slider (aOnSlideStop)="save()"></any-slider>
<script>
  document.querySelector("any-slider").addEventListener("aOnSlideStop", save);
  document.querySelector("any-input-text").helpText = "Required";
</script>`;
    const { code, changes: renamed } = migrateSource(source, "app.html", rules);
    expect(code).toBe(`<any-input-text helper-text="Required"></any-input-text>
<any-slider (aOnSlideEnd)="save()"></any-slider>
<script>
  document.querySelector("any-slider").addEventListener("aOnSlideEnd", save);
  document.querySelector("any-input-text").helperText = "Required";
</script>`);
    expect(renamed).toHaveLength(4);
    expect(rules.renames.find((rename: any) => rename.from === "helpText").anchor).toBe("members-1-2-0");
    // the published rules do not know the test set
    expect(migrateSource(source, "app.html").code).toBe(source);
  });

  it("turns into a breaking change when the major removes it", () => {
    const removed = [...DEPRECATION_SETS, REMOVED_SET];
    expect(setProblems(removed, "2.0.0")).toEqual([]);
    // 2.0.0 is out but the set is not removed: the names must go
    expect(setProblems(sets, "2.0.0")).toEqual([
      "deprecated-api.js 1.2.0: 2.0.0 is past 2.0.0, which removes these names: remove them and add removalIssue",
    ]);
    expect(removalChanges([REMOVED_SET])).toEqual([
      expect.objectContaining({ path: "/slider", version: "2.0.0", type: "breaking", issue: 9003, anchor: "events-1-2-0" }),
      expect.objectContaining({ path: "/input-text", version: "2.0.0", type: "breaking", issue: 9003, anchor: "members-1-2-0" }),
    ]);
    const list = [...changes.ALL_CHANGES, ...deprecationChanges([REMOVED_SET]), ...removalChanges([REMOVED_SET])];
    expect(badgeFor("/input-text", "1.2.0", list)).toMatchObject({ type: "breaking", version: "2.0.0", upcoming: true });
    expect(badgeFor("/input-text", "2.0.0", list)).toMatchObject({ type: "breaking", version: "2.0.0", upcoming: false });
    const notes = releaseApiChangesHtml("2.0.0", "2.0.0", list);
    expect(notes).toContain("change-badge--breaking");
    expect(notes).toContain("These names are gone");
    // the audit: the old names are gone now, and may not come back
    expect(deprecationProblems(components(false), removed, "2.0.0")).toEqual([]);
    expect(deprecationProblems(components(), removed, "2.0.0").map((problem: any) => problem.message)).toEqual([
      "removed in 2.0.0 (#9003): use helperText",
      "removed in 2.0.0 (#9003): emit aOnSlideEnd",
    ]);
    // the guide says so, and the codemod still migrates a 1.x app
    expect(html(laterDeprecationsHtml("html", removed)).querySelector("h3")!.textContent).toBe("Deprecated in 1.2.0, removed in 2.0.0");
    expect(migrateSource('<any-input-text help-text="x"></any-input-text>', "a.html", compileRules(codemodReleases(removed))).code).toBe(
      '<any-input-text helper-text="x"></any-input-text>'
    );
  });
});
