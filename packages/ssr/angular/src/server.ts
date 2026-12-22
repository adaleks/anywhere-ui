import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from "@angular/ssr/node";
import { renderAnywhereUI } from "@anywhere-ui/angular/ssr";
import express from "express";
import { join } from "node:path";

const browserDistFolder = join(import.meta.dirname, "../browser");

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.static(browserDistFolder, { maxAge: "1y", index: false, redirect: false }));

app.use((req, res, next) => {
  angularApp
    .handle(req)
    // renders the AnywhereUI components in the page as Declarative Shadow DOM
    .then(async (response) => (response ? writeResponseToNodeResponse(await renderAnywhereUI(response), res) : next()))
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env["pm_id"]) {
  const port = process.env["PORT"] || 4000;
  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
