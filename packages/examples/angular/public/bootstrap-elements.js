// Bootstraps the AnywhereUI custom elements outside the Angular bundle.
// The loader must not be bundled: it lazy-loads the Stencil entries and keeps a
// single runtime instance, which Angular's bundler would duplicate.
import { defineCustomElements } from "/loader/index.es2017.js";

defineCustomElements();
