import { AnywhereUIConfig } from "../interfaces";
import { shared } from "../utils/shared";

export class Config {
  private m = new Map<keyof AnywhereUIConfig, any>();

  reset(configObj: AnywhereUIConfig) {
    this.m = new Map<keyof AnywhereUIConfig, any>(
      Object.entries(configObj) as any
    );
  }

  get(key: keyof AnywhereUIConfig, fallback?: any): any {
    const value = this.m.get(key);
    return value !== undefined ? value : fallback;
  }

  getBoolean(key: keyof AnywhereUIConfig, fallback = false): boolean {
    const val = this.m.get(key);
    if (val === undefined) {
      return fallback;
    }
    if (typeof val === "string") {
      return val === "true";
    }
    return !!val;
  }

  getNumber(key: keyof AnywhereUIConfig, fallback?: number): number {
    const val = parseFloat(this.m.get(key));
    return isNaN(val) ? (fallback !== undefined ? fallback : NaN) : val;
  }

  set(key: keyof AnywhereUIConfig, value: any) {
    this.m.set(key, value);
  }

  /** A plain copy of every entry. */
  toObject(): AnywhereUIConfig {
    return Object.fromEntries(this.m) as AnywhereUIConfig;
  }
}

export const DEFAULT_TRANSLATIONS = {
  emptyMessage: "No results found",
  emptyFilterMessage: "No results found",
  choose: "Choose",
  passwordPrompt: "Enter a password",
  weak: "Weak",
  medium: "Medium",
  strong: "Strong",
  showPassword: "Show password",
  close: "Close",
  loading: "Loading",
  moreItems: "{0} more",
  otpCharacter: "Character {0} of {1}",
  ratingStar: "{0} of {1} stars",
  toggle: "Toggle content",
  resizePanel: "Resize panel {0}",
};

/**
 * Fills the entries every component reads, keeping the values already set.
 * Runs when the configuration is created and again on every `initialize()`.
 */
export const applyConfigDefaults = (c: Config) => {
  c.set("unstyled", c.getBoolean("unstyled", false));
  c.set("pt", c.get("pt", {}));
  c.set("externalStyles", c.get("externalStyles", null));
  c.set("translations", { ...DEFAULT_TRANSLATIONS, ...c.get("translations", {}) });
};

/**
 * A configuration object a page set on `window.AnywhereUI.config` before the
 * components loaded (not the shared `Config` instance itself).
 */
export const configFromWindow = (win: Window): AnywhereUIConfig => {
  const value = (win as any).AnywhereUI?.config;
  return value && typeof value.get !== "function" ? value : {};
};

export const configFromSession = (win: Window): any => {
  try {
    const configStr = win.sessionStorage.getItem(ANYWHERE_UI_SESSION_KEY);
    return configStr !== null ? JSON.parse(configStr) : {};
  } catch (e) {
    return {};
  }
};

export const saveConfig = (win: Window, c: any) => {
  try {
    win.sessionStorage.setItem(ANYWHERE_UI_SESSION_KEY, JSON.stringify(c));
  } catch (e) {
    return;
  }
};

export const configFromURL = (win: Window) => {
  const configObj: any = {};
  win.location.search
    .slice(1)
    .split("&")
    .map((entry) => entry.split("="))
    .map(([key, value]) => [decodeURIComponent(key), decodeURIComponent(value)])
    .filter(([key]) => startsWith(key, ANYWHERE_UI_PREFIX))
    .map(([key, value]) => [key.slice(ANYWHERE_UI_PREFIX.length), value])
    .forEach(([key, value]) => {
      configObj[key] = value;
    });

  return configObj;
};

const startsWith = (input: string, search: string): boolean => {
  return input.substr(0, search.length) === search;
};

const ANYWHERE_UI_PREFIX = "anywhere-ui:";

const ANYWHERE_UI_SESSION_KEY = "anywhere-ui-persist-config";

const createConfig = () => {
  const c = new Config();
  if (typeof window !== "undefined") {
    c.reset({
      ...configFromSession(window),
      persistConfig: false,
      ...configFromWindow(window),
      ...configFromURL(window),
    });
  }
  applyConfigDefaults(c);
  return c;
};

/**
 * The page's configuration, shared by every AnywhereUI build on the page (see
 * `utils/shared.ts`), so `setupConfig()` from `@anywhere-ui/core` also
 * configures the components a framework binding defines from
 * `dist/components`. It is ready with its defaults before any global script
 * runs: a component defined on its own never runs one.
 */
export const config: Config = /*@__PURE__*/ shared("config", createConfig);
