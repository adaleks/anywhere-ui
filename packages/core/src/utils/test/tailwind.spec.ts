// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { compile } from "@tailwindcss/node";
import { createRequire } from "node:module";
import { resolve } from "node:path";

/**
 * The CSS the Tailwind CSS integration (#389) generates. The browser behavior
 * (bridge, dark variant, adoptStyles) is covered by tailwind.e2e.ts.
 */

const coreDir = resolve(__dirname, "../../..");
const requireFromCore = createRequire(resolve(coreDir, "package.json"));

const tailwind4 = async (input: string, candidates: string[]) => {
  const compiler = await compile(input, { base: coreDir, onDependency: () => undefined });
  return compiler.build(candidates);
};

const postcss = requireFromCore("postcss");
const tailwindcss = requireFromCore("tailwindcss-v3");

const tailwind3 = async (config: Record<string, unknown>, html = "<div></div>") => {
  const result = await postcss([
    tailwindcss({ content: [{ raw: html }], corePlugins: { preflight: false }, ...config }),
  ]).process("@tailwind base; @tailwind utilities;", { from: undefined });
  return result.css as string;
};

const plugin = requireFromCore("./tailwind");
const compact = (css: string) => css.replace(/\s+/g, " ");

describe("Tailwind CSS v4 stylesheets", () => {
  it("tailwind.css bridges the theme and adds the utilities and part variants (through the package exports)", async () => {
    const css = compact(
      await tailwind4(`@import "tailwindcss"; @import "@anywhere-ui/core/css/tailwind.css";`, [
        "bg-any-primary",
        "text-any-muted",
        "rounded-any",
        "border-any-surface",
        "part-root:bg-red-500",
      ])
    );
    expect(css).toContain("--any-primary-500: var(--color-primary-500)");
    expect(css).toContain("--any-radius: var(--radius-md)");
    // the default palette the app's own @theme overrides
    expect(css).toContain("--color-primary-500: var(--color-indigo-500)");
    // the default dark variant
    expect(css).toMatch(/@media \(prefers-color-scheme: dark\) \{ --any-primary-50: var\(--color-primary-950\);/);
    expect(css).toContain("--any-surface-0: var(--color-surface-950)");
    expect(css).toContain(".bg-any-primary { background-color: var(--any-primary-500)");
    expect(css).toContain(".text-any-muted { color: var(--any-text-muted)");
    expect(css).toContain(".rounded-any { border-radius: var(--any-radius)");
    expect(css).toContain(".border-any-surface { border-color: var(--any-border)");
    expect(css).toContain(".part-root\\:bg-red-500::part(root)");
  });

  it("the bridge follows the app's dark variant and its own primary palette", async () => {
    const css = compact(
      await tailwind4(
        `@import "tailwindcss";
         @custom-variant dark (&:where([data-mode="dark"], [data-mode="dark"] *));
         @import "@anywhere-ui/core/css/tailwind.css";
         @theme { --color-primary-500: #0d9488; }`,
        []
      )
    );
    expect(css).toContain('&:where([data-mode="dark"], [data-mode="dark"] *) {');
    expect(css).toContain("--color-primary-500: #0d9488");
    expect(css).not.toContain("--color-primary-500: var(--color-indigo-500)");
  });

  it("tailwind-utilities.css leaves the AnywhereUI theme alone", async () => {
    const css = compact(
      await tailwind4(`@import "tailwindcss"; @import "@anywhere-ui/core/css/tailwind-utilities.css";`, [
        "bg-any-primary/20",
        "part-sheetHeader:p-4",
      ])
    );
    expect(css).not.toContain("--any-primary-500:");
    expect(css).toContain("color-mix(in oklab, var(--any-primary-500) 20%, transparent)");
    expect(css).toContain("::part(sheetHeader)");
  });
});

describe("Tailwind CSS v3 plugin", () => {
  // Tailwind v3 loads most of itself on the first build: pay that once here, not in the
  // 5 s of the first test (it ran out of them in the full, parallel Vitest run)
  beforeAll(async () => {
    await tailwind3({});
  }, 60_000);

  it("bridges the theme's colors, with the media dark mode by default", async () => {
    const colors = requireFromCore("tailwindcss-v3/colors");
    const css = compact(await tailwind3({ theme: { extend: { colors: { primary: colors.teal } } }, plugins: [plugin] }));
    expect(css).toContain(`--any-primary-500: ${colors.teal[500]}`);
    expect(css).toContain(`--any-surface-500: ${colors.slate[500]}`);
    expect(css).toMatch(/@media \(prefers-color-scheme: dark\) \{ :root, :root\[data-theme\], :root\[theme\] \{ --any-primary-50: #042f2e/);
  });

  it("follows the class and selector dark modes and the dark option, without class selectors", async () => {
    expect(await tailwind3({ darkMode: ["class", ".night"], plugins: [plugin] })).toContain(':root[class~="night"]');
    expect(await tailwind3({ darkMode: "selector", plugins: [plugin] })).toContain(':root:is([class~="dark"])');
    expect(await tailwind3({ plugins: [plugin({ dark: ':root[data-mode="dark"]' })] })).toContain(':root[data-mode="dark"]');
  });

  it("adds the utilities and part variants; bridge: false keeps the AnywhereUI theme", async () => {
    const css = compact(
      await tailwind3(
        { plugins: [plugin({ bridge: false })] },
        '<div class="bg-any-primary/20 rounded-any font-any border-any-surface part-root:p-4 part-[box]:p-2"></div>'
      )
    );
    expect(css).not.toContain("--any-primary-500:");
    expect(css).toContain("color-mix(in srgb, var(--any-primary-500) calc(0.2 * 100%), transparent)");
    expect(css).toContain(".rounded-any { border-radius: var(--any-radius)");
    expect(css).toContain(".border-any-surface { border-color: var(--any-border)");
    expect(css).toContain(".part-root\\:p-4::part(root)");
    expect(css).toContain(".part-\\[box\\]\\:p-2::part(box)");
    expect(plugin.parts).toContain("root");
    expect(plugin.parts.some((name: string) => name.startsWith("any-"))).toBe(false);
  });
});
