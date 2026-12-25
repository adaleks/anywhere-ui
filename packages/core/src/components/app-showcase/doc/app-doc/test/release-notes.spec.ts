import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
// @ts-ignore: browser-ready showcase module without type declarations
import { parseChangelog, mergeReleases } from "../../../../../app/views/ReleaseNotes/ReleaseNotes.js";
// @ts-ignore: browser-ready showcase module without type declarations
import { RELEASE_HIGHLIGHTS, compareVersions } from "../../../../../app/data/release-notes.js";

// The release notes page keeps itself up to date from CHANGELOG.md: these cases
// are the ones every future release goes through.

const changelog = (...sections: string[]) => sections.join("\n\n");
const released = (version: string, date: string, ...items: string[]) =>
  `## [v${version}](https://github.com/adaleks/anywhere-ui/tree/v${version}) (${date})\n\n **Implemented New Features and Enhancements:**\n\n${items
    .map((item, index) => `- ${item} [#${index + 1}](https://github.com/adaleks/anywhere-ui/issues/${index + 1})`)
    .join("\n")}`;
const unreleased = (...items: string[]) =>
  `## [Unreleased]\n\n **Fixed Bugs:**\n\n${items.map((item) => `- ${item}`).join("\n")}`;
const story = (version: string) => ({ version, title: `Story of ${version}`, summary: "Curated.", highlights: [] });

describe("release notes", () => {
  it("parses the versions, dates, groups and issue links of CHANGELOG.md", () => {
    const entries = parseChangelog(changelog(unreleased("A fix"), released("1.1.0", "05/03/2027", "Chips")));
    expect(entries).toEqual([
      { version: null, date: null, groups: [{ title: "Fixed Bugs", items: [{ text: "A fix", issue: undefined, url: undefined }] }] },
      {
        version: "1.1.0",
        date: "5 Mar 2027",
        groups: [
          {
            title: "Implemented New Features and Enhancements",
            items: [{ text: "Chips", issue: "1", url: "https://github.com/adaleks/anywhere-ui/issues/1" }],
          },
        ],
      },
    ]);
  });

  it("lists a released version without a curated entry, with a generated title and summary", () => {
    const releases = mergeReleases(
      [story("1.0.0")],
      parseChangelog(changelog(released("1.1.0", "05/03/2027", "Chips", "Sheets"), released("1.0.0", "01/02/2027", "API")))
    );
    expect(releases.map((release) => [release.version, release.title, release.released])).toEqual([
      ["1.1.0", "AnywhereUI 1.1.0", true],
      ["1.0.0", "Story of 1.0.0", true],
    ]);
    expect(releases[0].summary).toBe("2 new features and enhancements.");
  });

  it("gives Unreleased to the next curated version, and shows it as Next without one", () => {
    const log = parseChangelog(changelog(unreleased("A fix"), released("1.0.0", "01/02/2027", "API")));
    const withStory = mergeReleases([story("1.2.0"), story("1.1.0"), story("1.0.0")], log);
    expect(withStory.map((release) => [release.version, release.upcoming, release.groups.length])).toEqual([
      ["1.2.0", true, 0],
      ["1.1.0", true, 1],
      ["1.0.0", false, 1],
    ]);

    const withoutStory = mergeReleases([story("1.0.0")], log);
    expect(withoutStory[0]).toMatchObject({ version: null, upcoming: true, title: "The next release", summary: "1 fix." });
    // an empty Unreleased section is not shown
    expect(mergeReleases([story("1.0.0")], parseChangelog(changelog("## [Unreleased]", released("1.0.0", "01/02/2027", "API"))))).toHaveLength(1);
  });

  it("after a release its curated story moves from Upcoming to the released version", () => {
    const before = mergeReleases(
      [story("1.1.0"), story("1.0.0")],
      parseChangelog(changelog(unreleased("A fix"), released("1.0.0", "01/02/2027", "API")))
    );
    expect(before[0]).toMatchObject({ version: "1.1.0", upcoming: true, released: false, date: null });
    // generate-changelog turns Unreleased into the dated section
    const after = mergeReleases(
      [story("1.1.0"), story("1.0.0")],
      parseChangelog(changelog("## [Unreleased]", released("1.1.0", "05/03/2027", "A fix"), released("1.0.0", "01/02/2027", "API")))
    );
    expect(after.map((release) => [release.version, release.upcoming, release.date, release.title])).toEqual([
      ["1.1.0", false, "5 Mar 2027", "Story of 1.1.0"],
      ["1.0.0", false, "1 Feb 2027", "Story of 1.0.0"],
    ]);
  });

  it("the real changelog and highlights: every version is listed, newest first, the curated ones keep their story", () => {
    const markdown = readFileSync(join(__dirname, "../../../../../../../../CHANGELOG.md"), "utf8");
    const entries = parseChangelog(markdown);
    const releases = mergeReleases(RELEASE_HIGHLIGHTS, entries);
    const versions = entries.filter((entry: any) => entry.version).map((entry: any) => entry.version);
    for (const version of versions) {
      expect(releases.some((release: any) => release.version === version), version).toBe(true);
    }
    const shown = releases.filter((release: any) => release.version).map((release: any) => release.version);
    expect([...shown].sort(compareVersions)).toEqual(shown);
    for (const curated of RELEASE_HIGHLIGHTS) {
      expect(releases.find((release: any) => release.version === curated.version)?.title).toBe(curated.title);
    }
  });
});
