import { ApplicationConfig, mergeApplicationConfig } from "@angular/core";
import { provideServerRendering, withRoutes } from "@angular/ssr";
import { provideAnywhereUIServerRendering } from "@anywhere-ui/angular/ssr";
import { appConfig } from "./app.config";
import { serverRoutes } from "./app.routes.server";

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    // writes the components' inputs as attributes, so they reach the server render
    provideAnywhereUIServerRendering(),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
