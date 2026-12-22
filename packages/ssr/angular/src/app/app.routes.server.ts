import { RenderMode, ServerRoute } from "@angular/ssr";

// render on every request (the smoke test checks the server render, not a prerendered file)
export const serverRoutes: ServerRoute[] = [{ path: "**", renderMode: RenderMode.Server }];
