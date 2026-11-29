import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  base: process.env.EXAMPLE_BASE ?? "/",
  plugins: [vue()],
  server: { port: 3103 },
  preview: { port: 3103 },
});
