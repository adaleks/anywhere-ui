import { defineCustomElements } from "@anywhere-ui/core/dist/components/index.js";

export { defineCustomElements };

/**
 * Registers the AnywhereUI custom elements. Call this once before mounting the app.
 */
export const setupAnywhereUISvelte = (): void => defineCustomElements();
