import { /*getMode, setMode,*/ setPlatformHelpers } from "@stencil/core";

import { AnywhereUIConfig /*, Mode, setupConfig*/ } from "../interfaces";
// import { isPlatform, setupPlatforms } from "../utils/platform";

import { config, saveConfig, configFromSession, configFromURL } from "./config";
import {
  initDeviceMode,
  normalizeDeviceMode,
  setDeviceMode,
  setMobileBreakpoint,
  DEFAULT_DEVICE_MODE,
} from "../utils/device-mode";

// declare const Context: any;

export const initialize = (userConfig: AnywhereUIConfig = {}) => {
  if (typeof (window as any) === "undefined") {
    return;
  }

  //   const doc = window.document;
  const win = window;
  // Context.config = config;
  const AnywhereUI = ((win as any).AnywhereUI = (win as any).AnywhereUI || {});

  const platformHelpers: any = {};
  if (userConfig._ael) {
    platformHelpers.ael = userConfig._ael;
  }
  if (userConfig._rel) {
    platformHelpers.rel = userConfig._rel;
  }
  if (userConfig._ce) {
    platformHelpers.ce = userConfig._ce;
  }
  setPlatformHelpers(platformHelpers);

  const configObj = {
    ...configFromSession(win),
    persistConfig: false,
    ...AnywhereUI.config,
    ...configFromURL(win),
    ...userConfig,
  };

  config.reset(configObj);
  if (config.getBoolean("persistConfig")) {
    saveConfig(win, configObj);
  }

  config.set("unstyled", config.getBoolean("unstyled", false));
  config.set("pt", config.get("pt", {}));
  config.set("externalStyles", config.get("externalStyles", null));
  config.set(
    "deviceMode",
    normalizeDeviceMode(config.get("deviceMode")) ?? DEFAULT_DEVICE_MODE
  );

  config.set("translations", {
    emptyMessage: "No results found",
    emptyFilterMessage: "No results found",
    choose: "Choose",
  });

  AnywhereUI.config = config;
  // Runtime switches for pages that load the components with a <script> tag.
  AnywhereUI.setDeviceMode = setDeviceMode;
  AnywhereUI.setMobileBreakpoint = setMobileBreakpoint;
  initDeviceMode();
};

export default initialize;
