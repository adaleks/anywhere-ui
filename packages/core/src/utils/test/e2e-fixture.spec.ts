import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Every e2e test takes `test` from utils/test/playwright.ts, so modes such as
// slow frames (E2E_SLOW_FRAMES) reach all of them.
const src = fileURLToPath(new URL("../..", import.meta.url));
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

describe("e2e fixture", () => {
  it("every *.e2e.ts imports test from utils/test/playwright", () => {
    const offenders = walk(src)
      .filter((file) => file.endsWith(".e2e.ts"))
      .filter((file) => {
        const text = readFileSync(file, "utf8");
        const direct = /import\s*\{[^}]*\btest\b[^}]*\}\s*from\s*"@(stencil\/playwright|playwright\/test)"/.test(text);
        const shared = /from\s*"(\.\.?\/)+(utils\/test\/)?playwright"/.test(text);
        return direct || !shared;
      })
      .map((file) => relative(src, file));
    expect(offenders).toEqual([]);
  });
});
