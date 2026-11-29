import { defineCustomElements } from "@anywhere-ui/core/loader";

export { defineCustomElements };

/**
 * Registers the AnywhereUI custom elements. Call this once before mounting the app.
 */
export const setupAnywhereUISvelte = (): Promise<void> =>
  defineCustomElements();
