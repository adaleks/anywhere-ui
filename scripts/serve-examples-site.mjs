// Serves the assembled examples site from packages/examples/dist-examples.
// The site is built with a base path for GitHub Pages, so the prefix can be
// provided with EXAMPLES_PREVIEW_PREFIX when previewing a deployment build.
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../packages/examples/dist-examples");
const prefix = (process.env.EXAMPLES_PREVIEW_PREFIX ?? "/").replace(/\/?$/, "/");
const port = Number(process.env.PORT ?? 4178);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

if (!existsSync(root)) {
  console.error(`[examples-site] ${root} does not exist, run "npm run build.examples.site" first`);
  process.exit(1);
}

createServer((request, response) => {
  let url = decodeURIComponent((request.url ?? "/").split("?")[0]);
  if (!url.startsWith(prefix)) {
    response.statusCode = 404;
    response.end("not found");
    return;
  }
  url = url.slice(prefix.length);
  const file = !url || url.endsWith("/") ? join(root, url, "index.html") : join(root, url);
  if (!existsSync(file) || statSync(file).isDirectory()) {
    response.statusCode = 404;
    response.end("not found");
    return;
  }
  response.setHeader("Content-Type", types[extname(file)] ?? "application/octet-stream");
  createReadStream(file).pipe(response);
}).listen(port, () => {
  console.log(`[examples-site] http://localhost:${port}${prefix}`);
});
