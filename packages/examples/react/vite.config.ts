import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.EXAMPLE_BASE ?? "/",
  esbuild: { jsx: "automatic" },
  optimizeDeps: { exclude: ["@anywhere-ui/core", "@anywhere-ui/react"] },
  server: { port: 3102 },
  preview: { port: 3102 },
});
