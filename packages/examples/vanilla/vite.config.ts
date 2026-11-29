import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.EXAMPLE_BASE ?? "/",
  server: { port: 3101 },
  preview: { port: 3101 },
});
