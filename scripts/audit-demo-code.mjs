import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = "packages/core/src/components/app-showcase/pages";
const problems = [];
const files = [];

for (const component of readdirSync(root)) {
  const dir = join(root, component);
  if (!statSync(dir).isDirectory()) continue;
  for (const entry of readdirSync(dir, { recursive: true })) {
    const file = String(entry);
    if (file.endsWith(".tsx")) files.push(join(dir, file));
  }
}

for (const file of files) {
  const source = readFileSync(file, "utf8");
  if (!source.includes("<app-code")) continue;
  const basic = source.match(/basic:\s*`([\s\S]*?)`/)?.[1]?.trim() || "";
  const html = source.match(/html:\s*`([\s\S]*?)`/)?.[1]?.trim() || "";
  const js = source.match(/javascript:\s*`((?:\\`|[^`])*)`/)?.[1]?.trim() || "";
  const relative = file.replace(/\\/g, "/");

  if (!basic || !html || !js) {
    problems.push(`${relative}: needs basic, html and javascript tabs`);
    continue;
  }
  if (basic === html || basic.length >= html.length) {
    problems.push(`${relative}: basic must be shorter than html`);
  }
  if (/\[[a-zA-Z]+\]=|\(aOn[A-Z]/.test(html)) {
    problems.push(`${relative}: html contains framework-only bindings`);
  }
  if (
    js.length < 60 ||
    (!/document\.(querySelector|querySelectorAll|getElementById|getElementsByName)/.test(js) &&
      !/from "@anywhere-ui\/core"/.test(js))
  ) {
    problems.push(`${relative}: javascript needs real data and a DOM lookup`);
  }
}

if (problems.length) {
  console.error(`[demo-code] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[demo-code] OK: ${files.length} demo files`);
