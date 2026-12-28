import { /*getMode, setMode,*/ setPlatformHelpers } from "@stencil/core";

import { AnywhereUIConfig /*, Mode, setupConfig*/ } from "../interfaces";
// import { isPlatform, setupPlatforms } from "../utils/platform";

import {
  applyConfigDefaults,
  config,
  configFromURL,
  configFromWindow,
  saveConfig,
} from "./config";
import {
  initDeviceMode,
  refreshDeviceMode,
  normalizeDeviceMode,
  setDeviceMode,
  setMobileBreakpoint,
  DEFAULT_DEVICE_MODE,
} from "../utils/device-mode";
import { adoptStyles } from "../utils/styles";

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

  // The configuration is shared by every AnywhereUI build on the page and
  // already holds the session, URL and earlier values: merge, never drop them
  // (another build, or `setupConfig()`, may have initialized it first).
  const configObj = {
    ...config.toObject(),
    ...configFromWindow(win),
    ...configFromURL(win),
    ...userConfig,
  };

  config.reset(configObj);
  if (config.getBoolean("persistConfig")) {
    saveConfig(win, configObj);
  }

  applyConfigDefaults(config);
  config.set(
    "deviceMode",
    normalizeDeviceMode(config.get("deviceMode")) ?? DEFAULT_DEVICE_MODE
  );

  AnywhereUI.config = config;
  // Runtime switches for pages that load the components with a <script> tag.
  AnywhereUI.setDeviceMode = setDeviceMode;
  AnywhereUI.setMobileBreakpoint = setMobileBreakpoint;
  AnywhereUI.adoptStyles = adoptStyles;
  initDeviceMode();
  // components that are already on the page follow a changed deviceMode
  refreshDeviceMode();
};

export default initialize;
