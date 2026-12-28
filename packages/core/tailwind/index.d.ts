/** Options of the AnywhereUI plugin for Tailwind CSS v3. */
export interface AnywhereUITailwindOptions {
  /** `false` keeps the AnywhereUI theme: only the utilities and the `part-<name>:` variants. Default `true`. */
  bridge?: boolean;
  /** The selector or at-rule of dark mode when the `darkMode` setting cannot express it (`":root[data-mode=dark]"`). */
  dark?: string;
}

interface AnywhereUITailwindPlugin {
  handler: (api: any) => void;
  config: Record<string, unknown>;
}

/** The AnywhereUI plugin for Tailwind CSS v3: `plugins: [anywhereUI]` or `plugins: [anywhereUI({ bridge: false })]`. */
declare function anywhereUI(options?: AnywhereUITailwindOptions): AnywhereUITailwindPlugin;
declare namespace anywhereUI {
  /** The CSS part names the `part-<name>:` variant knows. */
  const parts: readonly string[];
  const __isOptionsFunction: true;
}
export default anywhereUI;
