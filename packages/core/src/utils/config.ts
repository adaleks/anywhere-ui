import { initialize } from "../global/anywhere-global";
import { config as sharedConfig } from "../global/config";
import { Translation } from "./translation";
import type { PTGlobalOptions } from "./pt";
import type { AnywhereStyle } from "./styles";
import type { DeviceMode } from "./device-mode";

export interface AnywhereUIConfig {
  /**
   * When it's set to `false`, it disables all material-design ripple-effects across the app.
   * Defaults to `true`.
   */
  rippleEffect?: boolean;

  /**
   * Unstyled mode is enabled for the whole suite by setting unstyled as true.
   * Theming is implemented with the pass through properties in unstyled mode.
   */
  unstyled?: boolean;

  /**
   * Global pass through options, keyed by component name and section.
   */
  pt?: PTGlobalOptions;

  /**
   * External style sheets adopted by every component shadow root. Use this to
   * style PT classes inside shadow DOM.
   */
  externalStyles?: AnywhereStyle | AnywhereStyle[];

  /**
   * Chooses between the desktop and the mobile (touch) presentation of every
   * component: `auto` follows the viewport and pointer, `mobile` and
   * `desktop` force one. A component's own `deviceMode` prop wins over this
   * value. Defaults to `auto`; set `desktop` to keep the desktop presentation
   * everywhere.
   * Change it at runtime with `setDeviceMode()`.
   */
  deviceMode?: DeviceMode;

  /**
   * Viewport width in pixels up to which `deviceMode: "auto"` resolves to
   * mobile. Touch-only devices (`(hover: none) and (pointer: coarse)`) are
   * mobile at any width. Defaults to `768`.
   */
  mobileBreakpoint?: number;

  /**
   * Reserved for a future platform theme (for example iOS or Android styles).
   * It is not used yet; use `deviceMode` for the mobile presentation.
   */
  mode?: string;

  translations?: Translation;

  persistConfig?: boolean;
  _zoneGate?: (h: () => any) => any;
  _ael?: (el: any, name: string, cb: any, opts: any) => any;
  _rel?: (el: any, name: string, cb: any, opts: any) => any;
  _ce?: (eventName: string, opts: any) => any;
}

// const translation: Translation = {
//   emptyMessage: "No results found",
//   emptyFilterMessage: "No results found",
// };

/**
 * Configures AnywhereUI for the page. Values are merged into the configuration
 * every AnywhereUI build on the page shares, so it works before or after the
 * components are defined and whichever entry it is imported from.
 */
export const setupConfig = (config: AnywhereUIConfig) => {
  initialize(config);
  return sharedConfig;
};
