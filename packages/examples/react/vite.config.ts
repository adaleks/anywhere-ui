import { defineConfig } from "vite";

export default defineConfig({
  esbuild: { jsx: "automatic" },
  optimizeDeps: { exclude: ["@anywhere-ui/core", "@anywhere-ui/react"] },
  server: { port: 3102 },
  preview: { port: 3102 },
});
