// Watch the example sources, rebuild the assembled site and live-reload the
// browser. Serves the same output as the GitHub Pages deployment.
import { createServer } from "node:http";
import {
  createReadStream,
  existsSync,
  readFileSync,
  statSync,
  watch,
} from "node:fs";
import { spawn } from "node:child_process";
import { extname, join } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..");
const examplesRoot = join(repoRoot, "packages/examples");
const root = join(examplesRoot, "dist-examples");
const prefix = (process.env.EXAMPLES_PREVIEW_PREFIX ?? "/").replace(/\/?$/, "/");
const port = Number(process.env.PORT ?? 4178);
const clients = new Set();
let building = false;
let pending = false;
let timer;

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
  console.error(
    `[examples-site] ${root} does not exist, run "npm run build.examples.site" first`
  );
  process.exit(1);
}

const liveReload = `<script>
(() => {
  const source = new EventSource("${prefix}__examples_events");
  source.onmessage = (event) => {
    if (event.data === "reload") location.reload();
  };
})();
</script>`;

const build = () => {
  if (building) {
    pending = true;
    return;
  }
  building = true;
  pending = false;
  console.log("[examples-site] rebuilding…");
  const child = spawn(process.execPath, ["scripts/build-examples-site.mjs"], {
    cwd: repoRoot,
    env: process.env,
    stdio: "inherit",
  });
  child.on("exit", (code) => {
    building = false;
    if (code === 0) {
      console.log("[examples-site] rebuild complete");
      for (const response of clients) {
        response.write("data: reload\n\n");
      }
    } else {
      console.error(`[examples-site] rebuild failed (${code})`);
    }
    if (pending) {
      build();
    }
  });
};

const scheduleBuild = (filename) => {
  const normalized = (filename ?? "").replace(/\\/g, "/");
  if (
    !normalized ||
    normalized === "shared" ||
    normalized.endsWith("/shared") ||
    normalized.endsWith("\\shared") ||
    normalized.startsWith("shared/") ||
    normalized.includes("/shared/") ||
    normalized.includes("\\shared\\") ||
    normalized.includes("component-api.") ||
    /node_modules|dist-examples|\.tmp|\.log/.test(normalized)
  ) {
    return;
  }
  clearTimeout(timer);
  timer = setTimeout(build, 600);
};

createServer((request, response) => {
  let url = decodeURIComponent((request.url ?? "/").split("?")[0]);

  if (url === `${prefix}__examples_events`) {
    response.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    response.write("retry: 1000\n\n");
    clients.add(response);
    request.on("close", () => clients.delete(response));
    return;
  }

  if (!url.startsWith(prefix)) {
    response.statusCode = 404;
    response.end("not found");
    return;
  }
  url = url.slice(prefix.length);
  const file =
    !url || url.endsWith("/") ? join(root, url, "index.html") : join(root, url);
  if (!existsSync(file) || statSync(file).isDirectory()) {
    response.statusCode = 404;
    response.end("not found");
    return;
  }

  const type = types[extname(file)] ?? "application/octet-stream";
  response.setHeader("Content-Type", type);
  response.setHeader("Cache-Control", "no-store");

  if (type.startsWith("text/html")) {
    const html = readFileSync(file, "utf8").replace(
      "</body>",
      `${liveReload}</body>`
    );
    response.end(html);
    return;
  }
  createReadStream(file).pipe(response);
}).listen(port, () => {
  console.log(`[examples-site] watch http://localhost:${port}${prefix}`);
});

const watchTargets = [
  join(examplesRoot, "shared"),
  join(examplesRoot, "site"),
  ...["vanilla", "react", "vue", "angular", "svelte"].map((name) =>
    join(examplesRoot, name, "src")
  ),
];

for (const target of watchTargets) {
  if (!existsSync(target)) {
    continue;
  }
  watch(target, { recursive: true }, (_event, filename) =>
    scheduleBuild(filename)
  );
}
