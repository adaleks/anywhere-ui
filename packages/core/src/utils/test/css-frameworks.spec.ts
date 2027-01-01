// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SEED_TOKENS } from "../../app/data/seed-tokens.js";

/**
 * The CSS framework bridges (#389, #390) set every public seed token, so a seed
 * added to the theming contract (src/app/data/seed-tokens.js) cannot be
 * forgotten in a bridge, and they only read the framework's own variables. The
 * browser behavior is covered by css-frameworks.e2e.ts and tailwind.e2e.ts.
 */

const read = (name: string) => readFileSync(resolve(__dirname, "../../../css", name), "utf8");
/** The custom properties a stylesheet declares (`--name:`), comments left out. */
const declared = (css: string) =>
  new Set([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
/** The custom properties it reads (`var(--name`). */
const used = (css: string) => new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]));

describe("CSS framework bridges", () => {
  const BRIDGES = [
    { file: "bootstrap.css", prefix: "--bs-" },
    { file: "bulma.css", prefix: "--bulma-" },
    { file: "tailwind.css", prefix: "--color-|--radius-|--font-|--text-|--shadow-" },
  ];

  for (const { file, prefix } of BRIDGES) {
    it(`${file} sets every seed token`, () => {
      const css = read(file);
      const missing = SEED_TOKENS.map((token) => token.name).filter((name) => !declared(css).has(name));
      expect(missing).toEqual([]);
    });

    it(`${file} reads only its framework's variables`, () => {
      const pattern = new RegExp(`^(${prefix})`);
      const foreign = [...used(read(file))].filter((name) => !pattern.test(name));
      expect(foreign).toEqual([]);
    });
  }

  it("the seeds are set on :root and the forms of the named themes' attribute", () => {
    for (const file of ["bootstrap.css", "bulma.css", "tailwind.css"]) {
      expect(read(file)).toMatch(/:root,\s*:root\[data-theme\],\s*:root\[theme\]\s*\{/);
    }
  });
});
